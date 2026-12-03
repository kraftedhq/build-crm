package server

import (
	"context"
	"errors"
	"net/http"
	"time"

	"github.com/go-chi/render"
	"github.com/google/uuid"
	"github.com/kraftedhq/build-crm/crm"
	"go.opentelemetry.io/otel/trace"
	"go.uber.org/zap"
)

type (
	subcontractHandler struct{ repo crm.SubcontractRepository }
	subcontractRequest struct {
		GenericRequest
		TenantID         string                `json:"tenant_id"`
		ProjectID        uuid.UUID             `json:"project_id"`
		SupplierID       uuid.UUID             `json:"supplier_id"`
		Number           string                `json:"number"`
		Title            string                `json:"title"`
		Description      string                `json:"description"`
		Status           crm.SubcontractStatus `json:"status"`
		CurrencyCode     string                `json:"currency_code"`
		ContractDate     *time.Time            `json:"contract_date"`
		StartDate        *time.Time            `json:"start_date"`
		EndDate          *time.Time            `json:"end_date"`
		ContractValue    float64               `json:"contract_value"`
		RetentionPercent float64               `json:"retention_percent"`
		PaymentTerms     string                `json:"payment_terms"`
		ScopeOfWork      string                `json:"scope_of_work"`
		Notes            string                `json:"notes"`
		CreatedBy        string                `json:"created_by"`
	}
)

func (r *subcontractRequest) Validate() error {
	r.Number = sanitizeText(r.Number)
	r.Title = sanitizeText(r.Title)
	r.Description = sanitizeText(r.Description)
	r.CurrencyCode = sanitizeText(r.CurrencyCode)
	r.PaymentTerms = sanitizeText(r.PaymentTerms)
	r.ScopeOfWork = sanitizeText(r.ScopeOfWork)
	r.Notes = sanitizeText(r.Notes)

	r.CreatedBy = sanitizeText(r.CreatedBy)
	if err := validateRequired("subcontract title", r.Title); err != nil {
		return err
	}

	if !r.Status.IsValid() {
		return crm.ErrInvalidSubcontractStatus
	}

	if r.CurrencyCode == "" {
		r.CurrencyCode = "USD"
	}

	if r.ContractValue < 0 || r.RetentionPercent < 0 {
		return errors.New("subcontract value and retention cannot be negative")
	}

	if r.StartDate != nil && r.EndDate != nil && r.EndDate.Before(*r.StartDate) {
		return errors.New("subcontract end date cannot be before start date")
	}

	return nil
}

func (h *subcontractHandler) listAll(
	ctx context.Context,
	span trace.Span,
	logger *zap.Logger,
	w http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	p := crm.PaginatorFromRequest(r)

	items, total, err := h.repo.ListAll(
		ctx,
		&crm.FindSubcontractOptions{TenantID: r.URL.Query().Get("tenant_id"), Paginator: p},
	)
	if err != nil {
		return newAPIStatus(http.StatusInternalServerError, "could not fetch subcontracts"), StatusFailed
	}

	return subcontractListResponse{
		Subcontracts: items,
		Meta:         pagingMeta(p, total),
		APIStatus:    newAPIStatus(http.StatusOK, "subcontracts fetched"),
	}, StatusSuccess
}

func (h *subcontractHandler) create(
	ctx context.Context,
	span trace.Span,
	logger *zap.Logger,
	w http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	req := new(subcontractRequest)
	if err := render.Bind(r, req); err != nil {
		return newAPIStatus(http.StatusBadRequest, "invalid request body"), StatusFailed
	}

	if err := req.Validate(); err != nil {
		return newAPIStatus(http.StatusBadRequest, err.Error()), StatusFailed
	}

	item := &crm.Subcontract{
		TenantID:         req.TenantID,
		ProjectID:        req.ProjectID,
		SupplierID:       req.SupplierID,
		Number:           req.Number,
		Title:            req.Title,
		Description:      req.Description,
		Status:           req.Status,
		CurrencyCode:     req.CurrencyCode,
		ContractDate:     req.ContractDate,
		StartDate:        req.StartDate,
		EndDate:          req.EndDate,
		ContractValue:    req.ContractValue,
		RetentionPercent: req.RetentionPercent,
		PaymentTerms:     req.PaymentTerms,
		ScopeOfWork:      req.ScopeOfWork,
		Notes:            req.Notes,
		CreatedBy:        req.CreatedBy,
	}

	created, err := h.repo.Create(ctx, item)
	if err != nil {
		return newAPIStatus(http.StatusInternalServerError, "could not create subcontract"), StatusFailed
	}

	return subcontractResponse{
		Subcontract: created,
		APIStatus:   newAPIStatus(http.StatusCreated, "subcontract created"),
	}, StatusSuccess
}

func (h *subcontractHandler) list(
	ctx context.Context,
	span trace.Span,
	logger *zap.Logger,
	w http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	id, err := parseResourceID(r)
	if err != nil {
		return newAPIStatus(http.StatusBadRequest, "invalid subcontract id"), StatusFailed
	}

	item, err := h.repo.List(ctx, &crm.FindSubcontractOptions{ID: id})
	if err != nil {
		return newAPIStatus(http.StatusNotFound, "subcontract not found"), StatusFailed
	}

	return subcontractResponse{
		Subcontract: item,
		APIStatus:   newAPIStatus(http.StatusOK, "subcontract fetched"),
	}, StatusSuccess
}

func (h *subcontractHandler) update(
	ctx context.Context,
	span trace.Span,
	logger *zap.Logger,
	w http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	id, err := parseResourceID(r)
	if err != nil {
		return newAPIStatus(http.StatusBadRequest, "invalid subcontract id"), StatusFailed
	}

	req := new(subcontractRequest)
	if err := render.Bind(r, req); err != nil {
		return newAPIStatus(http.StatusBadRequest, "invalid request body"), StatusFailed
	}

	if err := req.Validate(); err != nil {
		return newAPIStatus(http.StatusBadRequest, err.Error()), StatusFailed
	}

	item := &crm.Subcontract{
		ID:               id,
		TenantID:         req.TenantID,
		ProjectID:        req.ProjectID,
		SupplierID:       req.SupplierID,
		Number:           req.Number,
		Title:            req.Title,
		Description:      req.Description,
		Status:           req.Status,
		CurrencyCode:     req.CurrencyCode,
		ContractDate:     req.ContractDate,
		StartDate:        req.StartDate,
		EndDate:          req.EndDate,
		ContractValue:    req.ContractValue,
		RetentionPercent: req.RetentionPercent,
		PaymentTerms:     req.PaymentTerms,
		ScopeOfWork:      req.ScopeOfWork,
		Notes:            req.Notes,
		CreatedBy:        req.CreatedBy,
	}

	updated, err := h.repo.Update(ctx, item)
	if err != nil {
		return newAPIStatus(http.StatusInternalServerError, "could not update subcontract"), StatusFailed
	}

	return subcontractResponse{
		Subcontract: updated,
		APIStatus:   newAPIStatus(http.StatusOK, "subcontract updated"),
	}, StatusSuccess
}

func (h *subcontractHandler) delete(
	ctx context.Context,
	span trace.Span,
	logger *zap.Logger,
	w http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	id, err := parseResourceID(r)
	if err != nil {
		return newAPIStatus(http.StatusBadRequest, "invalid subcontract id"), StatusFailed
	}

	if err := h.repo.Delete(ctx, id); err != nil {
		return newAPIStatus(http.StatusInternalServerError, "could not delete subcontract"), StatusFailed
	}

	return deletedAPIResponse{APIStatus: newAPIStatus(http.StatusOK, "subcontract deleted")}, StatusSuccess
}
