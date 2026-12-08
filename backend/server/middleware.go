package server

import (
	"bytes"
	"context"
	"crypto/rand"
	"encoding/base64"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"mime"
	"net/http"
	"net/url"
	"os"
	"strings"
	"sync/atomic"
	"time"

	"github.com/go-chi/chi/v5/middleware"
	"github.com/go-chi/render"
	"github.com/google/uuid"
	"github.com/gorilla/csrf"
	"github.com/kraftedhq/build-crm/crm"
	"github.com/kraftedhq/build-crm/crm/config"
	"github.com/kraftedhq/build-crm/crm/internal/pkg/jwttoken"
	"github.com/kraftedhq/build-crm/crm/internal/pkg/util"
	"github.com/microcosm-cc/bluemonday"
	"go.uber.org/zap"
)

const (
	userCtx ctxKeyUser = "user"
)

type ctxKeyUser string

var RequestIDHeader = "X-Request-Id"

var (
	prefix string
	reqid  uint64
)

var (
	xForwardedFor = http.CanonicalHeaderKey("X-Forwarded-For")
	xRealIP       = http.CanonicalHeaderKey("X-Real-IP")
)

// Key to use when setting the request ID.
type ctxKeyRequestID int

// RequestIDKey is the key that holds the unique request ID in a request context.
const RequestIDKey ctxKeyRequestID = 0

// HTTPThrottleKeyFunc throttles unauthenticated users by their IP.
// It goes through cloudflare, X-Forwarded-For and X-Real-IP to determine the
// correct IP
//
// For authenticated requests, it throttles individually instead of IP wild
func HTTPThrottleKeyFunc(r *http.Request) (string, error) {
	if doesUserExistInContext(r.Context()) {
		return getUserFromContext(r.Context()).ID.String(), nil
	}

	return getIP(r), nil
}

func tokenFromRequest(r *http.Request) (string, error) {
	ss := strings.Split(r.Header.Get("Authorization"), " ")

	if len(ss) != 2 {
		return "", errors.New("invalid bearer token structure")
	}

	return ss[1], nil
}

func doesUserExistInContext(ctx context.Context) bool {
	_, ok := ctx.Value(userCtx).(*crm.User)
	return ok
}

func writeUserToCtx(ctx context.Context, user *crm.User) context.Context {
	return context.WithValue(ctx, userCtx, user)
}

func getUserFromContext(ctx context.Context) *crm.User {
	return ctx.Value(userCtx).(*crm.User)
}

func init() {
	hostname, err := os.Hostname()
	if hostname == "" || err != nil {
		hostname = "localhost"
	}

	var (
		buf [12]byte
		b64 string
	)
	for len(b64) < 10 {
		rand.Read(buf[:])
		b64 = base64.StdEncoding.EncodeToString(buf[:])
		b64 = strings.NewReplacer("+", "", "/", "").Replace(b64)
	}

	prefix = fmt.Sprintf("%s/%s", hostname, b64[0:10])
}

func RequestID(next http.Handler) http.Handler {
	fn := func(w http.ResponseWriter, r *http.Request) {
		ctx := r.Context()

		requestID := r.Header.Get(RequestIDHeader)
		if requestID == "" {
			myid := atomic.AddUint64(&reqid, 1)
			requestID = fmt.Sprintf("%s-%06d", prefix, myid)
		}

		ctx = context.WithValue(ctx, RequestIDKey, requestID)
		next.ServeHTTP(w, r.WithContext(ctx))
	}

	return http.HandlerFunc(fn)
}

func getIP(r *http.Request) string {
	cloudflareIP := r.Header.Get("CF-Connecting-IP")
	if !util.IsStringEmpty(cloudflareIP) {
		return cloudflareIP
	}

	if xff := r.Header.Get(xForwardedFor); xff != "" {
		i := strings.Index(xff, ", ")

		if i == -1 {
			i = len(xff)
		}

		ip := xff[:i]
		if !util.IsStringEmpty(ip) {
			return ip
		}
	}

	xIP := r.Header.Get(xRealIP)
	if !util.IsStringEmpty(xIP) {
		return xIP
	}

	return r.RemoteAddr
}

func GetReqID(ctx context.Context) string {
	if ctx == nil {
		return ""
	}

	if reqID, ok := ctx.Value(RequestIDKey).(string); ok {
		return reqID
	}

	return ""
}

// NextRequestID generates the next request ID in the sequence.
func NextRequestID() uint64 {
	return atomic.AddUint64(&reqid, 1)
}

func writeRequestIDHeader(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("X-Request-ID", retrieveRequestID(r))
		next.ServeHTTP(w, r)
	})
}

func retrieveRequestID(r *http.Request) string { return middleware.GetReqID(r.Context()) }

func requireAuthentication(
	logger *zap.Logger,
	jwtManager jwttoken.JWTokenManager,
	_ config.Config,
	userRepo crm.UserRepository,
) func(next http.Handler) http.Handler {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			rid := uuid.NewString()
			ctx := withRequestID(r.Context(), rid)

			logger := logger.With(
				zap.String("request_id", rid),
				zap.String("path", r.URL.Path),
			)

			token, err := tokenFromRequest(r)
			if err != nil {
				_ = render.Render(
					w,
					r,
					newAPIStatus(http.StatusUnauthorized, "session key not exists in request"),
				)

				return
			}

			data, err := jwtManager.ParseJWToken(token)
			if err != nil {
				logger.Error("could not parse JWT", zap.Error(err))

				_ = render.Render(
					w,
					r,
					newAPIStatus(http.StatusUnauthorized, "could not validate JWT token"),
				)

				return
			}

			if data.ExpiresAt.Before(time.Now()) {
				_ = render.Render(w, r, newAPIStatus(http.StatusUnauthorized, "session is expired"))
				return
			}

			user, err := userRepo.List(ctx, &crm.FindUserOptions{
				ID: data.UserID,
			})
			if err != nil {
				logger.Error("could not fetch user from database", zap.Error(err))

				_ = render.Render(
					w,
					r,
					newAPIStatus(
						http.StatusInternalServerError,
						"an error occurred while checking user",
					),
				)

				return
			}

			r = r.WithContext(writeUserToCtx(ctx, user))

			r = r.WithContext(writeUserToCtx(r.Context(), user))
			next.ServeHTTP(w, r)
		})
	}
}

func CSRFMiddleware(authKey []byte, cfg config.Config) func(http.Handler) http.Handler {
	secure := cfg.Env == config.EnvTypeProduction

	trustedOrigin := cfg.Frontend.AppURL
	if frontendURL, err := url.Parse(cfg.Frontend.AppURL); err == nil && frontendURL.Host != "" {
		trustedOrigin = frontendURL.Host
	}

	csrfMw := csrf.Protect(
		authKey,
		csrf.Secure(secure), // true in production (HTTPS)
		csrf.HttpOnly(true),
		csrf.RequestHeader("X-CSRF-Token"),
		csrf.TrustedOrigins([]string{trustedOrigin}),
	)

	return func(next http.Handler) http.Handler {
		return csrfMw(next)
	}
}

func SanitizeJSON(r io.Reader) (map[string]interface{}, error) {
	var data map[string]interface{}

	decoder := json.NewDecoder(r)
	decoder.UseNumber() // To preserve number precision

	if err := decoder.Decode(&data); err != nil {
		return nil, err
	}

	return data, nil
}

func SanitizeString(input string) string {
	p := bluemonday.StripTagsPolicy()
	return p.Sanitize(input)
}

func SanitizeRequest(r *http.Request) {
	// Sanitize URL
	if r.URL != nil {
		r.URL.Path = SanitizeString(r.URL.Path)
	}

	// Sanitize Headers
	for name, values := range r.Header {
		for i, value := range values {
			values[i] = SanitizeString(value)
		}

		r.Header[name] = values
	}

	// Sanitize Form fields
	if err := r.ParseForm(); err == nil {
		for key, values := range r.Form {
			for i, value := range values {
				values[i] = SanitizeString(value)
			}

			r.Form[key] = values
		}
	}

	// Sanitize Query parameters
	if r.URL != nil {
		query := r.URL.Query()
		for key, values := range query {
			for i, value := range values {
				values[i] = SanitizeString(value)
			}

			query[key] = values
		}

		r.URL.RawQuery = query.Encode()
	}
}

func securityHeaders(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("X-Content-Type-Options", "nosniff")
		next.ServeHTTP(w, r)
	})
}

func xssProtection(next http.Handler) http.Handler {
	policy := bluemonday.StrictPolicy()

	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		contentType, _, _ := mime.ParseMediaType(r.Header.Get("Content-Type"))

		switch contentType {
		case "application/json":
			body, err := io.ReadAll(r.Body)
			if err != nil {
				http.Error(w, "could not read request body", http.StatusBadRequest)
				return
			}

			var payload any
			if err := json.Unmarshal(body, &payload); err != nil {
				http.Error(w, "invalid JSON", http.StatusBadRequest)
				return
			}

			sanitizeValue(payload, policy)

			sanitized, err := json.Marshal(payload)
			if err != nil {
				http.Error(w, "could not sanitize request body", http.StatusInternalServerError)
				return
			}

			r.Body = io.NopCloser(bytes.NewReader(sanitized))
			r.ContentLength = int64(len(sanitized))
		case "application/x-www-form-urlencoded":
			if err := r.ParseForm(); err != nil {
				http.Error(w, "invalid form", http.StatusBadRequest)
				return
			}

			for key, values := range r.PostForm {
				if shouldSkipXSSField(key) {
					continue
				}

				for i := range values {
					values[i] = policy.Sanitize(values[i])
				}
			}
		}

		next.ServeHTTP(w, r)
	})
}

func sanitizeValue(value any, policy *bluemonday.Policy) {
	switch typed := value.(type) {
	case map[string]any:
		for key, child := range typed {
			if shouldSkipXSSField(key) {
				continue
			}

			if text, ok := child.(string); ok {
				typed[key] = policy.Sanitize(text)
			} else {
				sanitizeValue(child, policy)
			}
		}
	case []any:
		for i, child := range typed {
			if text, ok := child.(string); ok {
				typed[i] = policy.Sanitize(text)
			} else {
				sanitizeValue(child, policy)
			}
		}
	}
}

func shouldSkipXSSField(key string) bool {
	key = strings.ToLower(key)

	return key == "password" || strings.HasSuffix(key, "password") ||
		key == "token" || strings.HasSuffix(key, "_token")
}

func zapRequestLogger(logger *zap.Logger, colorizeStatus bool) func(http.Handler) http.Handler {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			startedAt := time.Now()
			wrapped := middleware.NewWrapResponseWriter(w, r.ProtoMajor)
			ww := &loggingResponseWriter{WrapResponseWriter: wrapped}

			next.ServeHTTP(ww, r)

			functionName, _ := r.Context().Value(functionNameCtxKey).(string)
			if functionName == "" {
				functionName = r.Header.Get("X-Handler-Function")
			}

			fields := []zap.Field{
				zap.String("request_id", retrieveRequestID(r)),
				zap.String("function", functionName),
				zap.String("method", r.Method),
				zap.String("path", r.URL.RequestURI()),
				zap.String("remote_addr", r.RemoteAddr),
				zap.Int("status", ww.Status()),
				zap.Int("bytes", ww.BytesWritten()),
				zap.Duration("duration", time.Since(startedAt)),
			}

			if ww.Status() >= http.StatusBadRequest {
				if errMessage := responseError(ww.body.Bytes()); errMessage != "" {
					fields = append(fields, zap.String("error", errMessage))
				}
			}

			message := "http request"
			if colorizeStatus {
				message = fmt.Sprintf("http request %s", colorHTTPStatus(ww.Status()))
			}

			if ww.Status() >= http.StatusInternalServerError {
				logger.Error(message, fields...)
			} else if ww.Status() >= http.StatusBadRequest {
				logger.Warn(message, fields...)
			} else {
				logger.Info(message, fields...)
			}
		})
	}
}

func colorHTTPStatus(status int) string {
	color := "90"

	switch {
	case status >= http.StatusInternalServerError:
		color = "31"
	case status >= http.StatusBadRequest:
		color = "33"
	case status >= http.StatusMultipleChoices:
		color = "36"
	case status >= http.StatusOK:
		color = "32"
	}

	return fmt.Sprintf("\x1b[%sm%d\x1b[0m", color, status)
}

type ctxKeyFunctionName string

const functionNameCtxKey ctxKeyFunctionName = "function_name"

type loggingResponseWriter struct {
	middleware.WrapResponseWriter
	body bytes.Buffer
}

func (w *loggingResponseWriter) Write(p []byte) (int, error) {
	_, _ = w.body.Write(p)
	return w.WrapResponseWriter.Write(p)
}

func responseError(body []byte) string {
	var status APIStatus
	if err := json.Unmarshal(body, &status); err == nil && status.Message != "" {
		return status.Message
	}

	return ""
}
