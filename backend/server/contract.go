package server

import (
	"context"
	"errors"
	"net/http"
	"strings"
	"time"

	"github.com/go-chi/render"
	"github.com/google/uuid"
	"github.com/kraftedhq/build-crm/crm"
	"go.opentelemetry.io/otel/trace"
	"go.uber.org/zap"
)

type contractHandler struct{ repo crm.ContractRepository }

type contractRequest struct {
	GenericRequest
	CustomerID       string             `json:"customer_id"`
	ProjectID        string             `json:"project_id"`
	SupplierID       string             `json:"supplier_id"`
	Number           string             `json:"number"`
	Title            string             `json:"title"`
	Description      string             `json:"description"`
	Status           crm.ContractStatus `json:"status"`
	CurrencyCode     string             `json:"currency_code"`
	ContractDate     string             `json:"contract_date"`
	StartDate        string             `json:"start_date"`
	EndDate          string             `json:"end_date"`
	ContractValue    float64            `json:"contract_value"`
	RetentionPercent float64            `json:"retention_percent"`
	PaymentTerms     string             `json:"payment_terms"`
	ScopeOfWork      string             `json:"scope_of_work"`
	Notes            string             `json:"notes"`
	CreatedBy        string             `json:"created_by"`
	contractDate     *time.Time
	startDate        *time.Time
	endDate          *time.Time

	contractCustomerID uuid.UUID
	contractProjectID  uuid.UUID
	contractSupplierID uuid.UUID
}

func (r *contractRequest) Validate() error {
	r.Number = sanitizeText(r.Number)
	r.Title = sanitizeText(r.Title)
	r.Description = sanitizeRichText(r.Description)
	r.CurrencyCode = sanitizeText(r.CurrencyCode)
	r.PaymentTerms = sanitizeRichText(r.PaymentTerms)
	r.ScopeOfWork = sanitizeRichText(r.ScopeOfWork)
	r.Notes = sanitizeRichText(r.Notes)

	r.CreatedBy = sanitizeText(r.CreatedBy)
	r.CustomerID = sanitizeText(r.CustomerID)
	r.ProjectID = sanitizeText(r.ProjectID)

	r.SupplierID = sanitizeText(r.SupplierID)
	if err := validateRequired("contract title", r.Title); err != nil {
		return err
	}

	if !r.Status.IsValid() {
		return crm.ErrInvalidContractStatus
	}

	if r.CurrencyCode == "" {
		r.CurrencyCode = "USD"
	}

	if err := r.parseRelationships(); err != nil {
		return err
	}

	if r.ContractValue < 0 || r.RetentionPercent < 0 {
		return errors.New("contract value and retention cannot be negative")
	}

	if err := r.parseDates(); err != nil {
		return err
	}

	if r.startDate != nil && r.endDate != nil && r.endDate.Before(*r.startDate) {
		return errors.New("contract end date cannot be before start date")
	}

	return nil
}

func (r *contractRequest) parseDates() error {
	parseDate := func(value string) (*time.Time, error) {
		if value == "" {
			return nil, nil
		}

		parsed, err := parseWorkActivityDate(value)
		if err != nil {
			return nil, crm.CRMError("contract dates must use YYYY-MM-DD or RFC3339 format")
		}

		return &parsed, nil
	}

	var err error
	if r.contractDate, err = parseDate(r.ContractDate); err != nil {
		return err
	}

	if r.startDate, err = parseDate(r.StartDate); err != nil {
		return err
	}

	if r.endDate, err = parseDate(r.EndDate); err != nil {
		return err
	}

	return nil
}

func (r *contractRequest) parseRelationships() error {
	parseID := func(field, label string) (uuid.UUID, error) {
		value := strings.TrimSpace(field)
		if value == "" {
			return uuid.Nil, nil
		}

		id, err := uuid.Parse(value)
		if err != nil {
			return uuid.Nil, crm.CRMError(label + " must be a valid UUID")
		}

		return id, nil
	}

	var err error
	if r.contractCustomerID, err = parseID(r.CustomerID, "customer id"); err != nil {
		return err
	}

	if r.contractProjectID, err = parseID(r.ProjectID, "project id"); err != nil {
		return err
	}

	if r.contractSupplierID, err = parseID(r.SupplierID, "supplier id"); err != nil {
		return err
	}

	return nil
}

func (h *contractHandler) listAll(
	ctx context.Context,
	span trace.Span,
	logger *zap.Logger,
	w http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	p := crm.PaginatorFromRequest(r)

	items, total, err := h.repo.ListAll(
		ctx,
		&crm.FindContractOptions{TenantID: r.URL.Query().Get("tenant_id"), Paginator: p},
	)
	if err != nil {
		return newAPIStatus(http.StatusInternalServerError, "could not fetch contracts"), StatusFailed
	}

	return contractListResponse{
		Contracts: items,
		Meta:      pagingMeta(p, total),
		APIStatus: newAPIStatus(http.StatusOK, "contracts fetched"),
	}, StatusSuccess
}

func (h *contractHandler) create(
	ctx context.Context,
	span trace.Span,
	logger *zap.Logger,
	w http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	req := new(contractRequest)
	if err := render.Bind(r, req); err != nil {
		logger.Error("invalid request body", zap.Error(err))
		return newAPIStatus(http.StatusBadRequest, "invalid request body"), StatusFailed
	}

	if err := req.Validate(); err != nil {
		logger.Error("invalid contract data", zap.Error(err))
		return newAPIStatus(http.StatusBadRequest, err.Error()), StatusFailed
	}

	user := getUserFromContext(ctx)
	item := &crm.Contract{
		CustomerID:       req.contractCustomerID,
		ProjectID:        req.contractProjectID,
		SupplierID:       req.contractSupplierID,
		Number:           req.Number,
		Title:            req.Title,
		Description:      req.Description,
		Status:           req.Status,
		CurrencyCode:     req.CurrencyCode,
		ContractDate:     req.contractDate,
		StartDate:        req.startDate,
		EndDate:          req.endDate,
		ContractValue:    req.ContractValue,
		RetentionPercent: req.RetentionPercent,
		PaymentTerms:     req.PaymentTerms,
		ScopeOfWork:      req.ScopeOfWork,
		Notes:            req.Notes,
		CreatedBy:        user.ID.String(),
	}

	created, err := h.repo.Create(ctx, item)
	if err != nil {
		return newAPIStatus(http.StatusInternalServerError, "could not create contract"), StatusFailed
	}

	return contractResponse{
		Contract:  created,
		APIStatus: newAPIStatus(http.StatusCreated, "contract created"),
	}, StatusSuccess
}

func (h *contractHandler) list(
	ctx context.Context,
	span trace.Span,
	logger *zap.Logger,
	w http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	id, err := parseResourceID(r)
	if err != nil {
		return newAPIStatus(http.StatusBadRequest, "invalid contract id"), StatusFailed
	}

	item, err := h.repo.List(ctx, &crm.FindContractOptions{ID: id})
	if err != nil {
		return newAPIStatus(http.StatusNotFound, "contract not found"), StatusFailed
	}

	return contractResponse{
		Contract:  item,
		APIStatus: newAPIStatus(http.StatusOK, "contract fetched"),
	}, StatusSuccess
}

func (h *contractHandler) update(
	ctx context.Context,
	span trace.Span,
	logger *zap.Logger,
	w http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	id, err := parseResourceID(r)
	if err != nil {
		return newAPIStatus(http.StatusBadRequest, "invalid contract id"), StatusFailed
	}

	req := new(contractRequest)
	if err := render.Bind(r, req); err != nil {
		return newAPIStatus(http.StatusBadRequest, "invalid request body"), StatusFailed
	}

	if err := req.Validate(); err != nil {
		return newAPIStatus(http.StatusBadRequest, err.Error()), StatusFailed
	}

	user := getUserFromContext(ctx)
	item := &crm.Contract{
		ID:               id,
		CustomerID:       req.contractCustomerID,
		ProjectID:        req.contractProjectID,
		SupplierID:       req.contractSupplierID,
		Number:           req.Number,
		Title:            req.Title,
		Description:      req.Description,
		Status:           req.Status,
		CurrencyCode:     req.CurrencyCode,
		ContractDate:     req.contractDate,
		StartDate:        req.startDate,
		EndDate:          req.endDate,
		ContractValue:    req.ContractValue,
		RetentionPercent: req.RetentionPercent,
		PaymentTerms:     req.PaymentTerms,
		ScopeOfWork:      req.ScopeOfWork,
		Notes:            req.Notes,
		CreatedBy:        user.ID.String(),
	}

	updated, err := h.repo.Update(ctx, item)
	if err != nil {
		return newAPIStatus(http.StatusInternalServerError, "could not update contract"), StatusFailed
	}

	return contractResponse{
		Contract:  updated,
		APIStatus: newAPIStatus(http.StatusOK, "contract updated"),
	}, StatusSuccess
}

func (h *contractHandler) delete(
	ctx context.Context,
	span trace.Span,
	logger *zap.Logger,
	w http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	id, err := parseResourceID(r)
	if err != nil {
		return newAPIStatus(http.StatusBadRequest, "invalid contract id"), StatusFailed
	}

	if err := h.repo.Delete(ctx, id); err != nil {
		return newAPIStatus(http.StatusInternalServerError, "could not delete contract"), StatusFailed
	}

	return deletedAPIResponse{APIStatus: newAPIStatus(http.StatusOK, "contract deleted")}, StatusSuccess
}
