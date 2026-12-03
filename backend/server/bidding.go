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

type bidHandler struct{ repo crm.BidRepository }

type bidRequest struct {
	GenericRequest
	TenantID           string        `json:"tenant_id"`
	ProjectID          uuid.UUID     `json:"project_id"`
	Number             string        `json:"number"`
	Title              string        `json:"title"`
	Description        string        `json:"description"`
	Status             crm.BidStatus `json:"status"`
	PublishedAt        *time.Time    `json:"published_at"`
	SubmissionDeadline *time.Time    `json:"submission_deadline"`
	OpeningDate        *time.Time    `json:"opening_date"`
	AwardedTo          *uuid.UUID    `json:"awarded_to"`
	CurrencyCode       string        `json:"currency_code"`
	EstimatedValue     float64       `json:"estimated_value"`
	Documents          []string      `json:"documents"`
	Notes              string        `json:"notes"`
	CreatedBy          string        `json:"created_by"`
}

func (r *bidRequest) Validate() error {
	r.Number = sanitizeText(r.Number)
	r.Title = sanitizeText(r.Title)
	r.Description = sanitizeText(r.Description)
	r.CurrencyCode = sanitizeText(r.CurrencyCode)
	r.Notes = sanitizeText(r.Notes)

	r.CreatedBy = sanitizeText(r.CreatedBy)
	if err := validateRequired("bid title", r.Title); err != nil {
		return err
	}

	if !r.Status.IsValid() {
		return crm.ErrInvalidBidStatus
	}

	if r.CurrencyCode == "" {
		r.CurrencyCode = "USD"
	}

	if r.EstimatedValue < 0 {
		return crm.CRMError("estimated value cannot be negative")
	}

	return nil
}

func (h *bidHandler) listAll(
	ctx context.Context,
	span trace.Span,
	logger *zap.Logger,
	w http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	p := crm.PaginatorFromRequest(r)

	items, total, err := h.repo.ListAll(
		ctx,
		&crm.FindBidOptions{TenantID: r.URL.Query().Get("tenant_id"), Paginator: p},
	)
	if err != nil {
		return newAPIStatus(http.StatusInternalServerError, "could not fetch bids"), StatusFailed
	}

	return bidListResponse{
		Bids:      items,
		Meta:      pagingMeta(p, total),
		APIStatus: newAPIStatus(http.StatusOK, "bids fetched"),
	}, StatusSuccess
}

func (h *bidHandler) create(
	ctx context.Context,
	span trace.Span,
	logger *zap.Logger,
	w http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	req := new(bidRequest)
	if err := render.Bind(r, req); err != nil {
		return newAPIStatus(http.StatusBadRequest, "invalid request body"), StatusFailed
	}

	if err := req.Validate(); err != nil {
		return newAPIStatus(http.StatusBadRequest, err.Error()), StatusFailed
	}

	item := &crm.Bid{
		TenantID:           req.TenantID,
		ProjectID:          req.ProjectID,
		Number:             req.Number,
		Title:              req.Title,
		Description:        req.Description,
		Status:             req.Status,
		PublishedAt:        req.PublishedAt,
		SubmissionDeadline: req.SubmissionDeadline,
		OpeningDate:        req.OpeningDate,
		AwardedTo:          req.AwardedTo,
		CurrencyCode:       req.CurrencyCode,
		EstimatedValue:     req.EstimatedValue,
		Documents:          req.Documents,
		Notes:              req.Notes,
		CreatedBy:          req.CreatedBy,
	}

	created, err := h.repo.Create(ctx, item)
	if err != nil {
		return newAPIStatus(http.StatusInternalServerError, "could not create bid"), StatusFailed
	}

	return bidResponse{Bid: created, APIStatus: newAPIStatus(http.StatusCreated, "bid created")}, StatusSuccess
}

func (h *bidHandler) list(
	ctx context.Context,
	span trace.Span,
	logger *zap.Logger,
	w http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	id, err := parseResourceID(r)
	if err != nil {
		return newAPIStatus(http.StatusBadRequest, "invalid bid id"), StatusFailed
	}

	item, err := h.repo.List(ctx, &crm.FindBidOptions{ID: id})
	if err != nil {
		return newAPIStatus(http.StatusNotFound, "bid not found"), StatusFailed
	}

	return bidResponse{Bid: item, APIStatus: newAPIStatus(http.StatusOK, "bid fetched")}, StatusSuccess
}

func (h *bidHandler) update(
	ctx context.Context,
	span trace.Span,
	logger *zap.Logger,
	w http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	id, err := parseResourceID(r)
	if err != nil {
		return newAPIStatus(http.StatusBadRequest, "invalid bid id"), StatusFailed
	}

	req := new(bidRequest)
	if err := render.Bind(r, req); err != nil {
		return newAPIStatus(http.StatusBadRequest, "invalid request body"), StatusFailed
	}

	if err := req.Validate(); err != nil {
		return newAPIStatus(http.StatusBadRequest, err.Error()), StatusFailed
	}

	item := &crm.Bid{
		ID:                 id,
		TenantID:           req.TenantID,
		ProjectID:          req.ProjectID,
		Number:             req.Number,
		Title:              req.Title,
		Description:        req.Description,
		Status:             req.Status,
		PublishedAt:        req.PublishedAt,
		SubmissionDeadline: req.SubmissionDeadline,
		OpeningDate:        req.OpeningDate,
		AwardedTo:          req.AwardedTo,
		CurrencyCode:       req.CurrencyCode,
		EstimatedValue:     req.EstimatedValue,
		Documents:          req.Documents,
		Notes:              req.Notes,
		CreatedBy:          req.CreatedBy,
	}

	updated, err := h.repo.Update(ctx, item)
	if err != nil {
		return newAPIStatus(http.StatusInternalServerError, "could not update bid"), StatusFailed
	}

	return bidResponse{Bid: updated, APIStatus: newAPIStatus(http.StatusOK, "bid updated")}, StatusSuccess
}

func (h *bidHandler) delete(
	ctx context.Context,
	span trace.Span,
	logger *zap.Logger,
	w http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	id, err := parseResourceID(r)
	if err != nil {
		return newAPIStatus(http.StatusBadRequest, "invalid bid id"), StatusFailed
	}

	if err := h.repo.Delete(ctx, id); err != nil {
		return newAPIStatus(http.StatusInternalServerError, "could not delete bid"), StatusFailed
	}

	return deletedAPIResponse{APIStatus: newAPIStatus(http.StatusOK, "bid deleted")}, StatusSuccess
}
