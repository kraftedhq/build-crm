package server

import (
	"context"
	"errors"
	"net/http"

	"github.com/go-chi/render"
	"github.com/google/uuid"
	"github.com/kraftedhq/build-crm/crm"
	"go.opentelemetry.io/otel/trace"
	"go.uber.org/zap"
)

type departmentHandler struct {
	repo crm.DepartmentRepository
}

type departmentRequest struct {
	GenericRequest
	Name        string               `json:"name"`
	Status      crm.DepartmentStatus `json:"status"`
	Description string               `json:"description"`
	HeadedBy    *uuid.UUID           `json:"headed_by"`
}

func (r *departmentRequest) Validate() error {
	r.Name = sanitizeText(r.Name)

	r.Description = sanitizeText(r.Description)
	if err := validateRequired("department name", r.Name); err != nil {
		return err
	}

	if r.Status == "" {
		r.Status = crm.DepartmentStatusActive
	}

	if !r.Status.IsValid() {
		return crm.ErrInvalidDepartmentStatus
	}

	return nil
}

// @Description List departments with pagination.
// @Tags Departments
// @Produce json
// @Security ApiKeyAuth
// @Param page query int false "Page number"
// @Param per_page query int false "Items per page"
// @Param search query string false "Search departments by name"
// @Param status query string false "Filter by department status (active or inactive)"
// @Success 200 {object} departmentListResponse "Departments fetched"
// @Failure 401 {object} APIStatus "Unauthorized"
// @Failure 500 {object} APIStatus "Could not fetch departments"
// @Router /v1/departments/ [get]
func (h *departmentHandler) listAll(
	ctx context.Context,
	span trace.Span,
	logger *zap.Logger,
	w http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	p := crm.PaginatorFromRequest(r)

	departmentStatus := crm.DepartmentStatus(r.URL.Query().Get("status"))
	if departmentStatus != "" && !departmentStatus.IsValid() {
		return newAPIStatus(http.StatusBadRequest, crm.ErrInvalidDepartmentStatus.Error()), StatusFailed
	}

	items, total, err := h.repo.ListAll(ctx, &crm.FindDepartmentOptions{
		Name:      r.URL.Query().Get("search"),
		Status:    departmentStatus,
		Paginator: p,
	})
	if err != nil {
		logger.Error("could not fetch departments", zap.Error(err))
		return newAPIStatus(http.StatusInternalServerError, "could not fetch departments"), StatusFailed
	}

	return departmentListResponse{
		Departments: items,
		Meta:        pagingMeta(p, total),
		APIStatus:   newAPIStatus(http.StatusOK, "departments fetched"),
	}, StatusSuccess
}

// @Description Create a department.
// @Tags Departments
// @Accept json
// @Produce json
// @Security ApiKeyAuth
// @Param department body departmentRequest true "Department details"
// @Success 201 {object} departmentResponse "Department created"
// @Failure 400 {object} APIStatus "Invalid request body"
// @Failure 401 {object} APIStatus "Unauthorized"
// @Failure 500 {object} APIStatus "Could not create department"
// @Router /v1/departments/ [post]
func (h *departmentHandler) create(
	ctx context.Context,
	span trace.Span,
	logger *zap.Logger,
	w http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	req := new(departmentRequest)
	if err := render.Bind(r, req); err != nil {
		logger.Error("invalid request body", zap.Error(err))
		return newAPIStatus(http.StatusBadRequest, "invalid request body"), StatusFailed
	}

	if err := req.Validate(); err != nil {
		return newAPIStatus(http.StatusBadRequest, err.Error()), StatusFailed
	}

	department, err := h.repo.Create(ctx, &crm.Department{
		Name:        req.Name,
		Status:      req.Status,
		Description: req.Description,
		HeadedBy:    req.HeadedBy,
	})
	if err != nil {
		return newAPIStatus(http.StatusInternalServerError, "could not create department"), StatusFailed
	}

	return departmentResponse{
		Department: department,
		APIStatus:  newAPIStatus(http.StatusCreated, "department created"),
	}, StatusSuccess
}

// @Description Fetch a department by reference.
// @Tags Departments
// @Produce json
// @Security ApiKeyAuth
// @Param reference path string true "Department reference"
// @Success 200 {object} departmentResponse "Department fetched"
// @Failure 400 {object} APIStatus "Invalid department id"
// @Failure 401 {object} APIStatus "Unauthorized"
// @Failure 404 {object} APIStatus "Department not found"
// @Failure 500 {object} APIStatus "Could not fetch department"
// @Router /v1/departments/{reference} [get]
func (h *departmentHandler) list(
	ctx context.Context,
	span trace.Span,
	logger *zap.Logger,
	w http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	id, err := parseResourceID(r)
	if err != nil {
		return newAPIStatus(http.StatusBadRequest, "invalid department id"), StatusFailed
	}

	department, err := h.repo.List(ctx, &crm.FindDepartmentOptions{ID: id})
	if err != nil {
		if errors.Is(err, crm.ErrDepartmentNotFound) {
			return newAPIStatus(http.StatusNotFound, err.Error()), StatusFailed
		}

		return newAPIStatus(http.StatusInternalServerError, "could not fetch department"), StatusFailed
	}

	return departmentResponse{
		Department: department,
		APIStatus:  newAPIStatus(http.StatusOK, "department fetched"),
	}, StatusSuccess
}

// @Description Update a department.
// @Tags Departments
// @Accept json
// @Produce json
// @Security ApiKeyAuth
// @Param reference path string true "Department reference"
// @Param department body departmentRequest true "Updated department details"
// @Success 200 {object} departmentResponse "Department updated"
// @Failure 400 {object} APIStatus "Invalid request body or department id"
// @Failure 401 {object} APIStatus "Unauthorized"
// @Failure 404 {object} APIStatus "Department not found"
// @Failure 500 {object} APIStatus "Could not update department"
// @Router /v1/departments/{reference} [patch]
func (h *departmentHandler) update(
	ctx context.Context,
	span trace.Span,
	logger *zap.Logger,
	w http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	id, err := parseResourceID(r)
	if err != nil {
		return newAPIStatus(http.StatusBadRequest, "invalid department id"), StatusFailed
	}

	req := new(departmentRequest)
	if err := render.Bind(r, req); err != nil {
		logger.Error("invalid request body", zap.Error(err))
		return newAPIStatus(http.StatusBadRequest, "invalid request body"), StatusFailed
	}

	if err := req.Validate(); err != nil {
		return newAPIStatus(http.StatusBadRequest, err.Error()), StatusFailed
	}

	department, err := h.repo.Update(ctx, &crm.Department{
		ID:          id,
		Name:        req.Name,
		Status:      req.Status,
		Description: req.Description,
		HeadedBy:    req.HeadedBy,
	})
	if err != nil {
		if errors.Is(err, crm.ErrDepartmentNotFound) {
			return newAPIStatus(http.StatusNotFound, err.Error()), StatusFailed
		}

		return newAPIStatus(http.StatusInternalServerError, "could not update department"), StatusFailed
	}

	return departmentResponse{
		Department: department,
		APIStatus:  newAPIStatus(http.StatusOK, "department updated"),
	}, StatusSuccess
}

// @Description Delete a department.
// @Tags Departments
// @Produce json
// @Security ApiKeyAuth
// @Param reference path string true "Department reference"
// @Success 200 {object} deletedAPIResponse "Department deleted"
// @Failure 400 {object} APIStatus "Invalid department id"
// @Failure 401 {object} APIStatus "Unauthorized"
// @Failure 404 {object} APIStatus "Department not found"
// @Failure 500 {object} APIStatus "Could not delete department"
// @Router /v1/departments/{reference} [delete]
func (h *departmentHandler) delete(
	ctx context.Context,
	span trace.Span,
	logger *zap.Logger,
	w http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	id, err := parseResourceID(r)
	if err != nil {
		return newAPIStatus(http.StatusBadRequest, "invalid department id"), StatusFailed
	}

	if err := h.repo.Delete(ctx, id); err != nil {
		if errors.Is(err, crm.ErrDepartmentNotFound) {
			return newAPIStatus(http.StatusNotFound, err.Error()), StatusFailed
		}

		return newAPIStatus(http.StatusInternalServerError, "could not delete department"), StatusFailed
	}

	return deletedAPIResponse{
		APIStatus: newAPIStatus(http.StatusOK, "department deleted"),
	}, StatusSuccess
}
