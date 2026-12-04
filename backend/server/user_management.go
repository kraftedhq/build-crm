package server

import (
	"context"
	"errors"
	"net/http"
	"strings"

	"github.com/go-chi/chi/v5"
	"github.com/go-chi/render"
	"github.com/google/uuid"
	"github.com/kraftedhq/build-crm/crm"
	"go.opentelemetry.io/otel/trace"
	"go.uber.org/zap"
)

type userManagementHandler struct {
	repo crm.UserRepository
}

type managedUserData struct {
	ID        string `json:"id"`
	Number    string `json:"number"`
	Name      string `json:"name"`
	FirstName string `json:"first_name"`
	OtherName string `json:"other_name"`
	Email     string `json:"email"`
	Phone     string `json:"phone"`
	Role      string `json:"role"`
	Status    string `json:"status"`
}

type updateManagedUserRequest struct {
	GenericRequest
	FirstName string         `json:"first_name"`
	OtherName string         `json:"other_name"`
	Phone     string         `json:"phone"`
	Role      crm.RoleName   `json:"role"`
	Status    crm.UserStatus `json:"status"`
}

func (r *updateManagedUserRequest) Validate() error {
	r.FirstName = strings.TrimSpace(sanitizeText(r.FirstName))
	r.OtherName = strings.TrimSpace(sanitizeText(r.OtherName))
	r.Phone = strings.TrimSpace(sanitizeText(r.Phone))
	r.Role = crm.RoleName(strings.ToUpper(strings.TrimSpace(string(r.Role))))
	r.Status = crm.UserStatus(strings.ToLower(strings.TrimSpace(string(r.Status))))

	if r.FirstName == "" {
		return errors.New("first name is required")
	}

	if r.Role != "ADMIN" && r.Role != "STAFF" {
		return errors.New("invalid user role")
	}

	if !r.Status.IsValid() {
		return crm.ErrInvalidUserStatus
	}

	return nil
}

// @Description List all CRM users.
// @Tags Users
// @Produce json
// @Security ApiKeyAuth
// @Success 200 {object} userManagementListResponse "Users fetched"
// @Failure 401 {object} APIStatus "Unauthorized"
// @Failure 403 {object} APIStatus "Administrator access required"
// @Failure 500 {object} APIStatus "Could not fetch users"
// @Router /v1/users [get]
func (h *userManagementHandler) listAll(
	ctx context.Context,
	span trace.Span,
	logger *zap.Logger,
	w http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	users, total, err := h.repo.ListAll(ctx, &crm.FindUserOptions{})
	if err != nil {
		logger.Error("could not list users", zap.Error(err))
		return newAPIStatus(http.StatusInternalServerError, "could not fetch users"), StatusFailed
	}

	data := make([]managedUserData, 0, len(users))
	for _, user := range users {
		data = append(data, toManagedUserData(user))
	}

	return userManagementListResponse{
		Data:      data,
		Total:     total,
		APIStatus: newAPIStatus(http.StatusOK, "users fetched"),
	}, StatusSuccess
}

// @Description Fetch a CRM user by ID.
// @Tags Users
// @Produce json
// @Security ApiKeyAuth
// @Param reference path string true "User ID"
// @Success 200 {object} userManagementResponse "User fetched"
// @Failure 400 {object} APIStatus "Invalid user ID"
// @Failure 401 {object} APIStatus "Unauthorized"
// @Failure 403 {object} APIStatus "Administrator access required"
// @Failure 404 {object} APIStatus "User not found"
// @Failure 500 {object} APIStatus "Could not fetch user"
// @Router /v1/users/{reference} [get]
func (h *userManagementHandler) get(
	ctx context.Context,
	span trace.Span,
	logger *zap.Logger,
	w http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	id, err := uuid.Parse(chi.URLParam(r, "reference"))
	if err != nil {
		return newAPIStatus(http.StatusBadRequest, "invalid user ID"), StatusFailed
	}

	user, err := h.repo.List(ctx, &crm.FindUserOptions{ID: id})
	if errors.Is(err, crm.ErrUserNotFound) {
		return newAPIStatus(http.StatusNotFound, "user not found"), StatusFailed
	}

	if err != nil {
		logger.Error("could not fetch user", zap.Error(err))
		return newAPIStatus(http.StatusInternalServerError, "could not fetch user"), StatusFailed
	}

	return userManagementResponse{
		Data:      toManagedUserData(user),
		APIStatus: newAPIStatus(http.StatusOK, "user fetched"),
	}, StatusSuccess
}

// @Description Update a CRM user's name, phone, role, and status.
// @Tags Users
// @Accept json
// @Produce json
// @Security ApiKeyAuth
// @Param reference path string true "User ID"
// @Param user body updateManagedUserRequest true "Updated user details"
// @Success 200 {object} userManagementResponse "User updated"
// @Failure 400 {object} APIStatus "Invalid user ID or request body"
// @Failure 401 {object} APIStatus "Unauthorized"
// @Failure 403 {object} APIStatus "Administrator access required"
// @Failure 404 {object} APIStatus "User not found"
// @Failure 500 {object} APIStatus "Could not update user"
// @Router /v1/users/{reference} [patch]
func (h *userManagementHandler) update(
	ctx context.Context,
	span trace.Span,
	logger *zap.Logger,
	w http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	id, err := uuid.Parse(chi.URLParam(r, "reference"))
	if err != nil {
		return newAPIStatus(http.StatusBadRequest, "invalid user ID"), StatusFailed
	}

	request := new(updateManagedUserRequest)
	if err := render.Bind(r, request); err != nil {
		return newAPIStatus(http.StatusBadRequest, "invalid request body"), StatusFailed
	}

	if err := request.Validate(); err != nil {
		return newAPIStatus(http.StatusBadRequest, err.Error()), StatusFailed
	}

	existing, err := h.repo.List(ctx, &crm.FindUserOptions{ID: id})
	if errors.Is(err, crm.ErrUserNotFound) {
		return newAPIStatus(http.StatusNotFound, "user not found"), StatusFailed
	}

	if err != nil {
		logger.Error("could not find user to update", zap.Error(err))
		return newAPIStatus(http.StatusInternalServerError, "could not update user"), StatusFailed
	}

	metadata := existing.Metadata
	if metadata == nil {
		metadata = &crm.UserMetadata{}
	}

	metadata.UserRole = request.Role

	updated, err := h.repo.Update(ctx, &crm.User{
		ID:          id,
		Email:       existing.Email,
		FullName:    strings.TrimSpace(request.FirstName + " " + request.OtherName),
		PhoneNumber: []string{request.Phone},
		Metadata:    metadata,
		Status:      request.Status,
	})
	if err != nil {
		logger.Error("could not update user", zap.Error(err))
		return newAPIStatus(http.StatusInternalServerError, "could not update user"), StatusFailed
	}

	return userManagementResponse{
		Data:      toManagedUserData(updated),
		APIStatus: newAPIStatus(http.StatusOK, "user updated"),
	}, StatusSuccess
}

func requireAdminUser(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if !doesUserExistInContext(r.Context()) {
			_ = render.Render(w, r, newAPIStatus(http.StatusUnauthorized, "authentication required"))
			return
		}

		user := getUserFromContext(r.Context())
		if user.Metadata == nil || user.Metadata.UserRole != crm.RoleName("ADMIN") {
			_ = render.Render(w, r, newAPIStatus(http.StatusForbidden, "administrator access required"))
			return
		}

		next.ServeHTTP(w, r)
	})
}

func toManagedUserData(user *crm.User) managedUserData {
	nameParts := strings.Fields(user.FullName)

	firstName, otherName := "", ""
	if len(nameParts) > 0 {
		firstName = nameParts[0]
		otherName = strings.Join(nameParts[1:], " ")
	}

	role := "STAFF"
	if user.Metadata != nil && user.Metadata.UserRole != "" {
		role = string(user.Metadata.UserRole)
	}

	return managedUserData{
		ID:        user.ID.String(),
		Number:    user.ID.String(),
		Name:      user.FullName,
		FirstName: firstName,
		OtherName: otherName,
		Email:     user.Email.String(),
		Phone:     strings.Join(user.PhoneNumber, ", "),
		Role:      role,
		Status:    strings.ToUpper(string(user.Status)),
	}
}
