package server

import (
	"context"
	"errors"
	"net/http"

	"github.com/go-chi/render"
	"github.com/kraftedhq/build-crm/crm"
	"go.opentelemetry.io/otel/trace"
	"go.uber.org/zap"
)

type personnelHandler struct {
	repo crm.PersonnelRepository
}

type personnelRequest struct {
	GenericRequest
	Name       string              `json:"name"`
	Email      string              `json:"email"`
	Phone      string              `json:"phone"`
	Gender     string              `json:"gender"`
	Role       string              `json:"role"`
	JobTitle   string              `json:"job_title"`
	Department string              `json:"department"`
	Address    string              `json:"address"`
	Status     crm.PersonnelStatus `json:"status"`
	Notes      string              `json:"notes"`
}

func (r *personnelRequest) Validate() error {
	r.Name = sanitizeText(r.Name)
	r.Email = normalizeEmail(r.Email)
	r.Phone = sanitizeText(r.Phone)
	r.Gender = sanitizeText(r.Gender)
	r.Role = sanitizeText(r.Role)
	r.JobTitle = sanitizeText(r.JobTitle)
	r.Department = sanitizeText(r.Department)
	r.Address = sanitizeText(r.Address)
	r.Notes = sanitizeText(r.Notes)

	if err := validateRequired("personnel name", r.Name); err != nil {
		return err
	}

	if !r.Status.IsValid() {
		return crm.ErrInvalidPersonnelStatus
	}

	return validateEmail("email", r.Email)
}

// @Description List personnel with pagination.
// @Tags Personnel
// @Produce json
// @Security ApiKeyAuth
// @Param page query int false "Page number"
// @Param per_page query int false "Items per page"
// @Param search query string false "Search personnel by name or email"
// @Success 200 {object} personnelListResponse "Personnel fetched"
// @Failure 401 {object} APIStatus "Unauthorized"
// @Failure 500 {object} APIStatus "Could not fetch personnel"
// @Router /v1/personnel/ [get]
func (h *personnelHandler) listAll(
	ctx context.Context,
	span trace.Span,
	logger *zap.Logger,
	w http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	p := crm.PaginatorFromRequest(r)

	items, total, err := h.repo.ListAll(ctx, &crm.FindPersonnelOptions{
		Paginator: p,
		Name:      r.URL.Query().Get("search"),
	})
	if err != nil {
		return newAPIStatus(
			http.StatusInternalServerError,
			"could not fetch personnel",
		), StatusFailed
	}

	return personnelListResponse{
		Personnel: items,
		Meta:      pagingMeta(p, total),
		APIStatus: newAPIStatus(http.StatusOK, "personnel fetched"),
	}, StatusSuccess
}

// @Description Create a personnel record.
// @Tags Personnel
// @Accept json
// @Produce json
// @Security ApiKeyAuth
// @Param personnel body personnelRequest true "Personnel details"
// @Success 201 {object} personnelResponse "Personnel created"
// @Failure 400 {object} APIStatus "Invalid request body"
// @Failure 401 {object} APIStatus "Unauthorized"
// @Failure 500 {object} APIStatus "Could not create personnel"
// @Router /v1/personnel/ [post]
func (h *personnelHandler) create(
	ctx context.Context,
	span trace.Span,
	logger *zap.Logger,
	w http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	req := new(personnelRequest)
	if err := render.Bind(r, req); err != nil {
		logger.Error("invalid request body", zap.Error(err))
		return newAPIStatus(http.StatusBadRequest, "invalid request body"), StatusFailed
	}

	if err := req.Validate(); err != nil {
		return newAPIStatus(http.StatusBadRequest, err.Error()), StatusFailed
	}

	item := &crm.Personnel{
		Name:       req.Name,
		Email:      req.Email,
		Phone:      req.Phone,
		Gender:     req.Gender,
		Role:       req.Role,
		JobTitle:   req.JobTitle,
		Department: req.Department,
		Address:    req.Address,
		Status:     req.Status,
		Notes:      req.Notes,
	}

	created, err := h.repo.Create(ctx, item)
	if err != nil {
		if errors.Is(err, crm.ErrPersonnelExists) {
			return newAPIStatus(http.StatusConflict, err.Error()), StatusFailed
		}

		return newAPIStatus(
			http.StatusInternalServerError,
			"could not create personnel",
		), StatusFailed
	}

	return personnelResponse{
		Personnel: created,
		APIStatus: newAPIStatus(http.StatusCreated, "personnel created"),
	}, StatusSuccess
}

// @Description Fetch a personnel record by reference.
// @Tags Personnel
// @Produce json
// @Security ApiKeyAuth
// @Param reference path string true "Personnel reference"
// @Success 200 {object} personnelResponse "Personnel fetched"
// @Failure 400 {object} APIStatus "Invalid personnel id"
// @Failure 401 {object} APIStatus "Unauthorized"
// @Failure 404 {object} APIStatus "Personnel not found"
// @Router /v1/personnel/{reference} [get]
func (h *personnelHandler) list(
	ctx context.Context,
	span trace.Span,
	logger *zap.Logger,
	w http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	id, err := parseResourceID(r)
	if err != nil {
		return newAPIStatus(http.StatusBadRequest, "invalid personnel id"), StatusFailed
	}

	item, err := h.repo.List(ctx, &crm.FindPersonnelOptions{ID: id})
	if err != nil {
		if errors.Is(err, crm.ErrPersonnelNotFound) {
			return newAPIStatus(http.StatusNotFound, err.Error()), StatusFailed
		}

		return newAPIStatus(http.StatusInternalServerError, "could not fetch personnel"), StatusFailed
	}

	return personnelResponse{
		Personnel: item,
		APIStatus: newAPIStatus(http.StatusOK, "personnel fetched"),
	}, StatusSuccess
}

// @Description Update a personnel record.
// @Tags Personnel
// @Accept json
// @Produce json
// @Security ApiKeyAuth
// @Param reference path string true "Personnel reference"
// @Param personnel body personnelRequest true "Updated personnel details"
// @Success 200 {object} personnelResponse "Personnel updated"
// @Failure 400 {object} APIStatus "Invalid request body or personnel id"
// @Failure 401 {object} APIStatus "Unauthorized"
// @Failure 500 {object} APIStatus "Could not update personnel"
// @Router /v1/personnel/{reference} [patch]
func (h *personnelHandler) update(
	ctx context.Context,
	span trace.Span,
	logger *zap.Logger,
	w http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	id, err := parseResourceID(r)
	if err != nil {
		return newAPIStatus(http.StatusBadRequest, "invalid personnel id"), StatusFailed
	}

	req := new(personnelRequest)
	if err := render.Bind(r, req); err != nil {
		logger.Error("invalid request body", zap.Error(err))
		return newAPIStatus(http.StatusBadRequest, "invalid request body"), StatusFailed
	}

	if err := req.Validate(); err != nil {
		return newAPIStatus(http.StatusBadRequest, err.Error()), StatusFailed
	}

	item := &crm.Personnel{
		ID:         id,
		Name:       req.Name,
		Email:      req.Email,
		Phone:      req.Phone,
		Gender:     req.Gender,
		Role:       req.Role,
		JobTitle:   req.JobTitle,
		Department: req.Department,
		Address:    req.Address,
		Status:     req.Status,
		Notes:      req.Notes,
	}

	updated, err := h.repo.Update(ctx, item)
	if err != nil {
		return newAPIStatus(
			http.StatusInternalServerError,
			"could not update personnel",
		), StatusFailed
	}

	return personnelResponse{
		Personnel: updated,
		APIStatus: newAPIStatus(http.StatusOK, "personnel updated"),
	}, StatusSuccess
}

// @Description Delete a personnel record.
// @Tags Personnel
// @Produce json
// @Security ApiKeyAuth
// @Param reference path string true "Personnel reference"
// @Success 200 {object} deletedAPIResponse "Personnel deleted"
// @Failure 400 {object} APIStatus "Invalid personnel id"
// @Failure 401 {object} APIStatus "Unauthorized"
// @Failure 500 {object} APIStatus "Could not delete personnel"
// @Router /v1/personnel/{reference} [delete]
func (h *personnelHandler) delete(
	ctx context.Context,
	span trace.Span,
	logger *zap.Logger,
	w http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	id, err := parseResourceID(r)
	if err != nil {
		return newAPIStatus(http.StatusBadRequest, "invalid personnel id"), StatusFailed
	}

	if err := h.repo.Delete(ctx, id); err != nil {
		return newAPIStatus(
			http.StatusInternalServerError,
			"could not delete personnel",
		), StatusFailed
	}

	return deletedAPIResponse{
		APIStatus: newAPIStatus(http.StatusOK, "personnel deleted"),
	}, StatusSuccess
}
