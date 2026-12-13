package server

import (
	"context"
	"net/http"
	"time"

	"github.com/go-chi/render"
	"github.com/google/uuid"
	"github.com/kraftedhq/build-crm/crm"
	"go.opentelemetry.io/otel/trace"
	"go.uber.org/zap"
)

type projectHandler struct{ repo crm.ProjectRepository }

type projectRequest struct {
	GenericRequest
	CustomerID  string  `json:"customer_id"`
	Name        string  `json:"name"`
	Description string  `json:"description"`
	Address     string  `json:"address"`
	StartDate   string  `json:"start_date"`
	EndDate     string  `json:"end_date"`
	Budget      float64 `json:"budget"`
	Status      string  `json:"status"`
	CreatedBy   string  `json:"created_by"`

	customerID *uuid.UUID
	startDate  *time.Time
	endDate    *time.Time
}

func (r *projectRequest) Validate() error {
	r.Name = sanitizeText(r.Name)
	r.Description = sanitizeText(r.Description)
	r.Address = sanitizeText(r.Address)
	r.CreatedBy = sanitizeText(r.CreatedBy)
	r.Status = sanitizeText(r.Status)
	r.CustomerID = sanitizeText(r.CustomerID)

	if err := validateRequired("project name", r.Name); err != nil {
		return err
	}

	if r.Budget < 0 {
		return crm.CRMError("budget cannot be negative")
	}

	if r.CustomerID != "" {
		id, err := uuid.Parse(r.CustomerID)
		if err != nil {
			return crm.CRMError("customer id must be a valid UUID")
		}

		r.customerID = &id
	}

	parseDate := func(value string) (*time.Time, error) {
		if value == "" {
			return nil, nil
		}

		date, err := time.Parse("2006-01-02", value)
		if err != nil {
			return nil, crm.CRMError("project dates must use YYYY-MM-DD format")
		}

		return &date, nil
	}

	var err error
	if r.startDate, err = parseDate(r.StartDate); err != nil {
		return err
	}

	if r.endDate, err = parseDate(r.EndDate); err != nil {
		return err
	}

	if r.startDate != nil && r.endDate != nil && r.endDate.Before(*r.startDate) {
		return crm.CRMError("end date cannot be before start date")
	}

	if r.Status != "" {
		validStatus := false

		for _, status := range []string{"PLANNED", "IN_PROGRESS", "ON_HOLD", "COMPLETED", "CANCELLED"} {
			if r.Status == status {
				validStatus = true
				break
			}
		}

		if !validStatus {
			return crm.CRMError("invalid project status")
		}
	}

	return nil
}

func (h *projectHandler) listAll(
	ctx context.Context,
	_ trace.Span,
	_ *zap.Logger,
	_ http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	p := crm.PaginatorFromRequest(r)

	customerID := uuid.Nil

	if value := r.URL.Query().Get("customer_id"); value != "" {
		parsed, err := uuid.Parse(value)
		if err != nil {
			return newAPIStatus(http.StatusBadRequest, "customer id must be a valid UUID"), StatusFailed
		}

		customerID = parsed
	}

	items, total, err := h.repo.ListAll(ctx, &crm.FindProjectOptions{
		Status:     r.URL.Query().Get("status"),
		CustomerID: customerID,
		Paginator:  p,
	})
	if err != nil {
		return newAPIStatus(http.StatusInternalServerError, "could not fetch projects"), StatusFailed
	}

	return projectListResponse{
		Projects:  items,
		Meta:      pagingMeta(p, total),
		APIStatus: newAPIStatus(http.StatusOK, "projects fetched"),
	}, StatusSuccess
}

func (h *projectHandler) create(
	ctx context.Context,
	_ trace.Span,
	logger *zap.Logger,
	_ http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	req := new(projectRequest)
	if err := render.Bind(r, req); err != nil {
		return newAPIStatus(http.StatusBadRequest, "invalid request body"), StatusFailed
	}

	if err := req.Validate(); err != nil {
		return newAPIStatus(http.StatusBadRequest, err.Error()), StatusFailed
	}

	item := req.project()
	item.Status = "PLANNED"

	item, err := h.repo.Create(ctx, item)
	if err != nil {
		logger.Error("could not create project", zap.Error(err))
		return newAPIStatus(http.StatusInternalServerError, "could not create project"), StatusFailed
	}

	return projectResponse{Project: item, APIStatus: newAPIStatus(http.StatusCreated, "project created")}, StatusSuccess
}

func (r *projectRequest) project() *crm.Project {
	return &crm.Project{
		CustomerID: r.customerID, Name: r.Name, Description: r.Description,
		Address: r.Address, StartDate: r.startDate, EndDate: r.endDate,
		Budget: r.Budget, Status: r.Status, CreatedBy: r.CreatedBy,
	}
}

func (h *projectHandler) list(
	ctx context.Context,
	_ trace.Span,
	_ *zap.Logger,
	_ http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	id, err := parseResourceID(r)
	if err != nil {
		return newAPIStatus(http.StatusBadRequest, "invalid project id"), StatusFailed
	}

	item, err := h.repo.List(ctx, &crm.FindProjectOptions{ID: id})
	if err != nil {
		return newAPIStatus(http.StatusNotFound, "project not found"), StatusFailed
	}

	return projectResponse{Project: item, APIStatus: newAPIStatus(http.StatusOK, "project fetched")}, StatusSuccess
}

func (h *projectHandler) update(
	ctx context.Context,
	_ trace.Span,
	_ *zap.Logger,
	_ http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	id, err := parseResourceID(r)
	if err != nil {
		return newAPIStatus(http.StatusBadRequest, "invalid project id"), StatusFailed
	}

	req := new(projectRequest)
	if err := render.Bind(r, req); err != nil {
		return newAPIStatus(http.StatusBadRequest, "invalid request body"), StatusFailed
	}

	if err := req.Validate(); err != nil {
		return newAPIStatus(http.StatusBadRequest, err.Error()), StatusFailed
	}

	item := req.project()
	item.ID = id

	updated, err := h.repo.Update(ctx, item)
	if err != nil {
		return newAPIStatus(http.StatusInternalServerError, "could not update project"), StatusFailed
	}

	return projectResponse{Project: updated, APIStatus: newAPIStatus(http.StatusOK, "project updated")}, StatusSuccess
}

func (h *projectHandler) delete(
	ctx context.Context,
	_ trace.Span,
	_ *zap.Logger,
	_ http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	id, err := parseResourceID(r)
	if err != nil {
		return newAPIStatus(http.StatusBadRequest, "invalid project id"), StatusFailed
	}

	if err := h.repo.Delete(ctx, id); err != nil {
		return newAPIStatus(http.StatusInternalServerError, "could not delete project"), StatusFailed
	}

	return deletedAPIResponse{APIStatus: newAPIStatus(http.StatusOK, "project deleted")}, StatusSuccess
}
