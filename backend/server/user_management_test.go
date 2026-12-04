package server

import (
	"context"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/go-chi/chi/v5"
	"github.com/google/uuid"
	"github.com/kraftedhq/build-crm/crm"
	crm_mocks "github.com/kraftedhq/build-crm/crm/mocks"
	"go.uber.org/mock/gomock"
	"go.uber.org/zap"
)

func TestUserManagementUpdate(t *testing.T) {
	controller := gomock.NewController(t)
	repo := crm_mocks.NewMockUserRepository(controller)
	userID := uuid.New()
	existing := &crm.User{
		ID:       userID,
		Email:    crm.Email("ada@example.com"),
		FullName: "Ada Lovelace",
		Metadata: &crm.UserMetadata{UserRole: "STAFF"},
		Status:   crm.UserStatusActive,
	}

	repo.EXPECT().List(gomock.Any(), gomock.Any()).Return(existing, nil)
	repo.EXPECT().Update(gomock.Any(), gomock.Any()).DoAndReturn(
		func(_ context.Context, user *crm.User) (*crm.User, error) {
			if user.Email != existing.Email {
				t.Errorf("expected email %q, got %q", existing.Email, user.Email)
			}

			if user.FullName != "Grace Hopper" {
				t.Errorf("expected updated name, got %q", user.FullName)
			}

			if user.PhoneNumber[0] != "+1 555 0100" {
				t.Errorf("expected updated phone, got %v", user.PhoneNumber)
			}

			if user.Metadata.UserRole != "ADMIN" {
				t.Errorf("expected ADMIN role, got %q", user.Metadata.UserRole)
			}

			if user.Status != crm.UserStatusPending {
				t.Errorf("expected pending status, got %q", user.Status)
			}

			return user, nil
		},
	)

	routeContext := chi.NewRouteContext()
	routeContext.URLParams.Add("reference", userID.String())
	request := httptest.NewRequest(
		"PATCH",
		"/v1/users/"+userID.String(),
		strings.NewReader(
			`{"first_name":"Grace","other_name":"Hopper","phone":"+1 555 0100","role":"ADMIN","status":"PENDING"}`,
		),
	)
	request.Header.Set("Content-Type", "application/json")
	request = request.WithContext(context.WithValue(request.Context(), chi.RouteCtxKey, routeContext))
	response, status := (&userManagementHandler{repo: repo}).update(
		request.Context(), nil, zap.NewNop(), httptest.NewRecorder(), request,
	)

	if status != StatusSuccess {
		t.Fatalf("expected successful status, got %v", status)
	}

	result, ok := response.(userManagementResponse)
	if !ok {
		t.Fatalf("expected userManagementResponse, got %T", response)
	}

	if result.Data.Name != "Grace Hopper" || result.Data.Email != "ada@example.com" {
		t.Fatalf("unexpected updated user response: %#v", result.Data)
	}
}
