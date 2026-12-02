package server

import (
	"io"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/gorilla/csrf"
	"github.com/kraftedhq/build-crm/crm/config"
)

func TestCSRFMiddlewareValidatesUnsafeRequests(t *testing.T) {
	handler := CSRFMiddleware(
		[]byte("0123456789abcdef0123456789abcdef"),
		config.Config{Frontend: config.Frontend{AppURL: "http://localhost:5173"}},
	)(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.Method == http.MethodGet {
			_, _ = io.WriteString(w, csrf.Token(r))
			return
		}

		w.WriteHeader(http.StatusNoContent)
	}))

	getRequest := httptest.NewRequest(http.MethodGet, "/", nil)
	getResponse := httptest.NewRecorder()
	handler.ServeHTTP(getResponse, getRequest)

	csrfToken := strings.TrimSpace(getResponse.Body.String())

	cookies := getResponse.Result().Cookies()
	if csrfToken == "" || len(cookies) == 0 {
		t.Fatal("CSRF middleware did not provide a token and cookie")
	}

	blockedRequest := httptest.NewRequest(http.MethodPost, "/", nil)
	blockedRequest.AddCookie(cookies[0])

	blockedResponse := httptest.NewRecorder()
	handler.ServeHTTP(blockedResponse, blockedRequest)

	if blockedResponse.Code != http.StatusForbidden {
		t.Fatalf(
			"expected missing CSRF token to return %d, got %d",
			http.StatusForbidden,
			blockedResponse.Code,
		)
	}

	validRequest := httptest.NewRequest(http.MethodPost, "/", nil)
	validRequest.AddCookie(cookies[0])
	validRequest.Header.Set("X-CSRF-Token", csrfToken)
	validRequest.Header.Set("Origin", "http://localhost:5173")

	validResponse := httptest.NewRecorder()
	handler.ServeHTTP(validResponse, validRequest)

	if validResponse.Code != http.StatusNoContent {
		t.Fatalf(
			"expected valid CSRF token to return %d, got %d: %s",
			http.StatusNoContent,
			validResponse.Code,
			validResponse.Body.String(),
		)
	}
}
