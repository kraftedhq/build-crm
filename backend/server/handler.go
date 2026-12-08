package server

import (
	"context"
	"net/http"
	"reflect"
	"runtime"

	"github.com/go-chi/render"
	"github.com/google/uuid"
	"go.opentelemetry.io/otel/codes"

	"github.com/kraftedhq/build-crm/crm/config"
	"go.opentelemetry.io/otel/trace"
	"go.uber.org/zap"
)

type Status uint8

const (
	StatusSuccess Status = iota
	StatusFailed
)

// crmHTTPHandler is a wrapper for HTTP handlers
// that helps to centralizes error handling, otel tracing amongst others
type CRMHTTPHandler func(
	context.Context,
	trace.Span,
	*zap.Logger,
	http.ResponseWriter,
	*http.Request) (render.Renderer, Status)

type requestIDKey struct{}

func withRequestID(ctx context.Context, id string) context.Context {
	return context.WithValue(ctx, requestIDKey{}, id)
}

// WrapCRMHTTPHandler is a middleware that wraps our handlers and manages errors
func WrapCRMHTTPHandler(
	logger *zap.Logger,
	handler CRMHTTPHandler,
	cfg config.Config,
	spanName string,
) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		functionName := "unknown"

		if pc := reflect.ValueOf(handler).Pointer(); pc != 0 {
			if fn := runtime.FuncForPC(pc); fn != nil {
				functionName = fn.Name()
			}
		}

		r.Header.Set("X-Handler-Function", functionName)

		rid := uuid.NewString()
		ctx := withRequestID(r.Context(), rid)

		logger := logger.With(zap.String("request_id", rid))

		if doesUserExistInContext(r.Context()) {
			userID := getUserFromContext(r.Context()).ID.String()
			logger = logger.With(zap.String("user_id", userID))
		}

		ctx, span, _ := getTracer(ctx, r, spanName, cfg.Otel.IsEnabled)
		defer span.End()

		// Set the handler function name on the span for access logging
		if fn := runtime.FuncForPC(reflect.ValueOf(handler).Pointer()); fn != nil {
			span.SetName(fn.Name())
		}

		resp, status := handler(ctx, span, logger, w, r)
		switch status {
		case StatusFailed:
			span.SetStatus(codes.Error, "")

		case StatusSuccess:
			span.SetStatus(codes.Ok, "")

		default:
			_ = render.Render(w, r, newAPIStatus(http.StatusInternalServerError, "unknown error"))
			return
		}

		err := render.Render(w, r, resp)
		if err != nil {
			logger.Error("could not write http response", zap.Error(err))
		}
	}
}
