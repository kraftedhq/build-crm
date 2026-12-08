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

type requisitionHandler struct{ repo crm.RequisitionRepository }

type requisitionRequest struct {
	GenericRequest
	TenantID     string                `json:"tenant_id"`
	ProjectID    uuid.UUID             `json:"project_id"`
	Number       string                `json:"number"`
	Title        string                `json:"title"`
	Description  string                `json:"description"`
	Status       crm.RequisitionStatus `json:"status"`
	RequestedBy  string                `json:"requested_by"`
	ApprovedBy   string                `json:"approved_by"`
	Department   string                `json:"department"`
	RequiredDate *time.Time            `json:"required_date"`
	SubmittedAt  *time.Time            `json:"submitted_at"`
	ApprovedAt   *time.Time            `json:"approved_at"`
	Notes        string                `json:"notes"`
}

func (r *requisitionRequest) Validate() error {
	r.Title = sanitizeText(r.Title)
	r.Description = sanitizeText(r.Description)
	r.RequestedBy = sanitizeText(r.RequestedBy)
	r.ApprovedBy = sanitizeText(r.ApprovedBy)
	r.Department = sanitizeText(r.Department)
	r.Number = sanitizeText(r.Number)

	r.Notes = sanitizeText(r.Notes)
	if err := validateRequired("requisition title", r.Title); err != nil {
		return err
	}

	if !r.Status.IsValid() {
		return crm.ErrInvalidRequisitionStatus
	}

	return nil
}

func (h *requisitionHandler) listAll(
	ctx context.Context,
	span trace.Span,
	logger *zap.Logger,
	w http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	p := crm.PaginatorFromRequest(r)

	items, total, err := h.repo.ListAll(
		ctx,
		&crm.FindRequisitionOptions{TenantID: r.URL.Query().Get("tenant_id"), Paginator: p},
	)
	if err != nil {
		return newAPIStatus(http.StatusInternalServerError, "could not fetch requisitions"), StatusFailed
	}

	return requisitionListResponse{
		Requisitions: items,
		Meta:         pagingMeta(p, total),
		APIStatus:    newAPIStatus(http.StatusOK, "requisitions fetched"),
	}, StatusSuccess
}

// @Router /v1/requisitions/ [post]
func (h *requisitionHandler) create(
	ctx context.Context,
	span trace.Span,
	logger *zap.Logger,
	w http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	req := new(requisitionRequest)
	if err := render.Bind(r, req); err != nil {
		logger.Error("invalid request body", zap.Error(err))
		return newAPIStatus(http.StatusBadRequest, "invalid request body"), StatusFailed
	}

	if err := req.Validate(); err != nil {
		return newAPIStatus(http.StatusBadRequest, err.Error()), StatusFailed
	}

	item := &crm.Requisition{
		TenantID:     req.TenantID,
		ProjectID:    req.ProjectID,
		Number:       req.Number,
		Title:        req.Title,
		Description:  req.Description,
		Status:       req.Status,
		RequestedBy:  req.RequestedBy,
		ApprovedBy:   req.ApprovedBy,
		Department:   req.Department,
		RequiredDate: req.RequiredDate,
		SubmittedAt:  req.SubmittedAt,
		ApprovedAt:   req.ApprovedAt,
		Notes:        req.Notes,
	}

	created, err := h.repo.Create(ctx, item)
	if err != nil {
		logger.Error("could not create requisition", zap.Error(err))
		return newAPIStatus(http.StatusInternalServerError, "could not create requisition"), StatusFailed
	}

	return requisitionResponse{
		Requisition: created,
		APIStatus:   newAPIStatus(http.StatusCreated, "requisition created"),
	}, StatusSuccess
}

func (h *requisitionHandler) list(
	ctx context.Context,
	span trace.Span,
	logger *zap.Logger,
	w http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	id, err := parseResourceID(r)
	if err != nil {
		return newAPIStatus(http.StatusBadRequest, "invalid requisition id"), StatusFailed
	}

	item, err := h.repo.List(ctx, &crm.FindRequisitionOptions{ID: id})
	if err != nil {
		return newAPIStatus(http.StatusNotFound, "requisition not found"), StatusFailed
	}

	return requisitionResponse{
		Requisition: item,
		APIStatus:   newAPIStatus(http.StatusOK, "requisition fetched"),
	}, StatusSuccess
}

func (h *requisitionHandler) update(
	ctx context.Context,
	span trace.Span,
	logger *zap.Logger,
	w http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	id, err := parseResourceID(r)
	if err != nil {
		return newAPIStatus(http.StatusBadRequest, "invalid requisition id"), StatusFailed
	}

	req := new(requisitionRequest)
	if err := render.Bind(r, req); err != nil {
		return newAPIStatus(http.StatusBadRequest, "invalid request body"), StatusFailed
	}

	if err := req.Validate(); err != nil {
		return newAPIStatus(http.StatusBadRequest, err.Error()), StatusFailed
	}

	item := &crm.Requisition{
		ID:           id,
		TenantID:     req.TenantID,
		ProjectID:    req.ProjectID,
		Number:       req.Number,
		Title:        req.Title,
		Description:  req.Description,
		Status:       req.Status,
		RequestedBy:  req.RequestedBy,
		ApprovedBy:   req.ApprovedBy,
		Department:   req.Department,
		RequiredDate: req.RequiredDate,
		SubmittedAt:  req.SubmittedAt,
		ApprovedAt:   req.ApprovedAt,
		Notes:        req.Notes,
	}

	updated, err := h.repo.Update(ctx, item)
	if err != nil {
		return newAPIStatus(http.StatusInternalServerError, "could not update requisition"), StatusFailed
	}

	return requisitionResponse{
		Requisition: updated,
		APIStatus:   newAPIStatus(http.StatusOK, "requisition updated"),
	}, StatusSuccess
}

func (h *requisitionHandler) delete(
	ctx context.Context,
	span trace.Span,
	logger *zap.Logger,
	w http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	id, err := parseResourceID(r)
	if err != nil {
		return newAPIStatus(http.StatusBadRequest, "invalid requisition id"), StatusFailed
	}

	if err := h.repo.Delete(ctx, id); err != nil {
		return newAPIStatus(http.StatusInternalServerError, "could not delete requisition"), StatusFailed
	}

	return deletedAPIResponse{APIStatus: newAPIStatus(http.StatusOK, "requisition deleted")}, StatusSuccess
}
