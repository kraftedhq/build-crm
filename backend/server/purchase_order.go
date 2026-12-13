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

type purchaseOrderHandler struct{ repo crm.PurchaseOrderRepository }

type purchaseOrderRequest struct {
	GenericRequest
	RequisitionID   string                  `json:"requisition_id"`
	ProjectID       string                  `json:"project_id"`
	SupplierID      string                  `json:"supplier_id"`
	Number          string                  `json:"number"`
	Status          crm.PurchaseOrderStatus `json:"status"`
	OrderDate       string                  `json:"order_date"`
	ExpectedDate    string                  `json:"expected_date"`
	Subtotal        float64                 `json:"subtotal"`
	TaxTotal        float64                 `json:"tax_total"`
	GrandTotal      float64                 `json:"grand_total"`
	PaymentTerms    string                  `json:"payment_terms"`
	DeliveryAddress string                  `json:"delivery_address"`
	Notes           string                  `json:"notes"`

	orderDate     *time.Time
	expectedDate  *time.Time
	projectID     uuid.UUID
	requisitionID *uuid.UUID
	supplierID    uuid.UUID
}

func (r *purchaseOrderRequest) Validate() error {
	r.Number = sanitizeText(r.Number)
	r.PaymentTerms = sanitizeText(r.PaymentTerms)
	r.DeliveryAddress = sanitizeText(r.DeliveryAddress)
	r.Notes = sanitizeText(r.Notes)

	if !r.Status.IsValid() {
		return crm.ErrInvalidPurchaseOrderStatus
	}

	if r.Subtotal < 0 {
		return errors.New("purchase order subtotal cannot be negative")
	}

	if r.TaxTotal < 0 {
		return errors.New("purchase order tax total cannot be negative")
	}

	if r.GrandTotal < 0 {
		return errors.New("purchase order grand total cannot be negative")
	}

	if err := r.parseRelationships(); err != nil {
		return err
	}

	if err := r.parseDates(); err != nil {
		return err
	}

	return nil
}

func (r *purchaseOrderRequest) parseRelationships() error {
	parseOptionalID := func(value, label string) (*uuid.UUID, error) {
		value = strings.TrimSpace(value)
		if value == "" {
			return nil, nil
		}

		id, err := uuid.Parse(value)
		if err != nil {
			return nil, crm.CRMError(label + " must be a valid UUID")
		}

		return &id, nil
	}

	projectID, err := parseOptionalID(r.ProjectID, "project id")
	if err != nil {
		return err
	}

	if projectID == nil {
		r.projectID = uuid.Nil
	} else {
		r.projectID = *projectID
	}

	r.requisitionID, err = parseOptionalID(r.RequisitionID, "requisition id")
	if err != nil {
		return err
	}

	supplierID, err := parseOptionalID(r.SupplierID, "supplier id")
	if err != nil {
		return err
	}

	if supplierID == nil {
		r.supplierID = uuid.Nil
	} else {
		r.supplierID = *supplierID
	}

	return nil
}

func (r *purchaseOrderRequest) parseDates() error {
	parseDate := func(value, label string) (*time.Time, error) {
		if strings.TrimSpace(value) == "" {
			return nil, nil
		}

		parsed, err := parseWorkActivityDate(value)
		if err != nil {
			return nil, crm.CRMError(label + " must use YYYY-MM-DD or RFC3339 format")
		}

		return &parsed, nil
	}

	var err error
	if r.orderDate, err = parseDate(r.OrderDate, "order date"); err != nil {
		return err
	}

	if r.expectedDate, err = parseDate(r.ExpectedDate, "expected date"); err != nil {
		return err
	}

	if r.orderDate != nil && r.expectedDate != nil && r.expectedDate.Before(*r.orderDate) {
		return errors.New("expected date cannot be before order date")
	}

	return nil
}

func (h *purchaseOrderHandler) listAll(
	ctx context.Context,
	span trace.Span,
	logger *zap.Logger,
	w http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	p := crm.PaginatorFromRequest(r)

	projectID := uuid.Nil

	if value := strings.TrimSpace(r.URL.Query().Get("project_id")); value != "" {
		parsed, err := uuid.Parse(value)
		if err != nil {
			return newAPIStatus(http.StatusBadRequest, "project id must be a valid UUID"), StatusFailed
		}

		projectID = parsed
	}

	supplierID := uuid.Nil

	if value := strings.TrimSpace(r.URL.Query().Get("supplier_id")); value != "" {
		parsed, err := uuid.Parse(value)
		if err != nil {
			return newAPIStatus(http.StatusBadRequest, "supplier id must be a valid UUID"), StatusFailed
		}

		supplierID = parsed
	}

	status := crm.PurchaseOrderStatus("")

	if value := strings.TrimSpace(r.URL.Query().Get("status")); value != "" {
		parsed, err := crm.ParsePurchaseOrderStatus(value)
		if err != nil {
			return newAPIStatus(http.StatusBadRequest, err.Error()), StatusFailed
		}

		status = parsed
	}

	items, total, err := h.repo.ListAll(
		ctx,
		&crm.FindPurchaseOrderOptions{
			ProjectID:  projectID,
			SupplierID: supplierID,
			Status:     status,
			Paginator:  p,
		},
	)
	if err != nil {
		logger.Error("failed to list purchase orders", zap.Error(err))
		return newAPIStatus(http.StatusInternalServerError, "could not fetch purchase orders"), StatusFailed
	}

	return purchaseOrderListResponse{
		PurchaseOrders: items,
		Meta:           pagingMeta(p, total),
		APIStatus:      newAPIStatus(http.StatusOK, "purchase orders fetched"),
	}, StatusSuccess
}

func (h *purchaseOrderHandler) create(
	ctx context.Context,
	span trace.Span,
	logger *zap.Logger,
	w http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	req := new(purchaseOrderRequest)
	if err := render.Bind(r, req); err != nil {
		logger.Error("failed to bind request", zap.Error(err))
		return newAPIStatus(http.StatusBadRequest, "invalid request body"), StatusFailed
	}

	if err := req.Validate(); err != nil {
		logger.Error("request validation failed", zap.Error(err))
		return newAPIStatus(http.StatusBadRequest, err.Error()), StatusFailed
	}

	user := getUserFromContext(ctx)
	item := &crm.PurchaseOrder{
		ProjectID:       req.projectID,
		RequisitionID:   req.requisitionID,
		SupplierID:      req.supplierID,
		Number:          req.Number,
		Status:          req.Status,
		OrderDate:       req.orderDate,
		ExpectedDate:    req.expectedDate,
		Subtotal:        req.Subtotal,
		TaxTotal:        req.TaxTotal,
		GrandTotal:      req.GrandTotal,
		PaymentTerms:    req.PaymentTerms,
		DeliveryAddress: req.DeliveryAddress,
		Notes:           req.Notes,
		CreatedBy:       user.ID.String(),
	}

	created, err := h.repo.Create(ctx, item)
	if err != nil {
		return newAPIStatus(http.StatusInternalServerError, "could not create purchase order"), StatusFailed
	}

	return purchaseOrderResponse{
		PurchaseOrder: created,
		APIStatus:     newAPIStatus(http.StatusCreated, "purchase order created"),
	}, StatusSuccess
}

func (h *purchaseOrderHandler) list(
	ctx context.Context,
	span trace.Span,
	logger *zap.Logger,
	w http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	id, err := parseResourceID(r)
	if err != nil {
		return newAPIStatus(http.StatusBadRequest, "invalid purchase order id"), StatusFailed
	}

	item, err := h.repo.List(ctx, &crm.FindPurchaseOrderOptions{ID: id})
	if err != nil {
		return newAPIStatus(http.StatusNotFound, "purchase order not found"), StatusFailed
	}

	return purchaseOrderResponse{
		PurchaseOrder: item,
		APIStatus:     newAPIStatus(http.StatusOK, "purchase order fetched"),
	}, StatusSuccess
}

func (h *purchaseOrderHandler) update(
	ctx context.Context,
	span trace.Span,
	logger *zap.Logger,
	w http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	id, err := parseResourceID(r)
	if err != nil {
		return newAPIStatus(http.StatusBadRequest, "invalid purchase order id"), StatusFailed
	}

	req := new(purchaseOrderRequest)
	if err := render.Bind(r, req); err != nil {
		return newAPIStatus(http.StatusBadRequest, "invalid request body"), StatusFailed
	}

	if err := req.Validate(); err != nil {
		return newAPIStatus(http.StatusBadRequest, err.Error()), StatusFailed
	}

	user := getUserFromContext(ctx)
	item := &crm.PurchaseOrder{
		ID:              id,
		ProjectID:       req.projectID,
		RequisitionID:   req.requisitionID,
		SupplierID:      req.supplierID,
		Number:          req.Number,
		Status:          req.Status,
		OrderDate:       req.orderDate,
		ExpectedDate:    req.expectedDate,
		Subtotal:        req.Subtotal,
		TaxTotal:        req.TaxTotal,
		GrandTotal:      req.GrandTotal,
		PaymentTerms:    req.PaymentTerms,
		DeliveryAddress: req.DeliveryAddress,
		Notes:           req.Notes,
		CreatedBy:       user.ID.String(),
	}

	updated, err := h.repo.Update(ctx, item)
	if err != nil {
		return newAPIStatus(http.StatusInternalServerError, "could not update purchase order"), StatusFailed
	}

	return purchaseOrderResponse{
		PurchaseOrder: updated,
		APIStatus:     newAPIStatus(http.StatusOK, "purchase order updated"),
	}, StatusSuccess
}

func (h *purchaseOrderHandler) delete(
	ctx context.Context,
	span trace.Span,
	logger *zap.Logger,
	w http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	id, err := parseResourceID(r)
	if err != nil {
		return newAPIStatus(http.StatusBadRequest, "invalid purchase order id"), StatusFailed
	}

	if err := h.repo.Delete(ctx, id); err != nil {
		return newAPIStatus(http.StatusInternalServerError, "could not delete purchase order"), StatusFailed
	}

	return deletedAPIResponse{APIStatus: newAPIStatus(http.StatusOK, "purchase order deleted")}, StatusSuccess
}
