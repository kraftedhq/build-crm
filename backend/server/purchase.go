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

type purchaseOrderHandler struct{ repo crm.PurchaseOrderRepository }

type purchaseOrderRequest struct {
	GenericRequest
	TenantID        string                  `json:"tenant_id"`
	ProjectID       uuid.UUID               `json:"project_id"`
	RequisitionID   *uuid.UUID              `json:"requisition_id"`
	SupplierID      uuid.UUID               `json:"supplier_id"`
	Number          string                  `json:"number"`
	Status          crm.PurchaseOrderStatus `json:"status"`
	CurrencyCode    string                  `json:"currency_code"`
	OrderDate       *time.Time              `json:"order_date"`
	ExpectedDate    *time.Time              `json:"expected_date"`
	Subtotal        float64                 `json:"subtotal"`
	TaxTotal        float64                 `json:"tax_total"`
	GrandTotal      float64                 `json:"grand_total"`
	PaymentTerms    string                  `json:"payment_terms"`
	DeliveryAddress string                  `json:"delivery_address"`
	Notes           string                  `json:"notes"`
	CreatedBy       string                  `json:"created_by"`
}

func (r *purchaseOrderRequest) Validate() error {
	r.Number = sanitizeText(r.Number)
	r.CurrencyCode = sanitizeText(r.CurrencyCode)
	r.PaymentTerms = sanitizeText(r.PaymentTerms)
	r.DeliveryAddress = sanitizeText(r.DeliveryAddress)
	r.Notes = sanitizeText(r.Notes)

	r.CreatedBy = sanitizeText(r.CreatedBy)
	if err := validateRequired("purchase order number", r.Number); err != nil {
		return err
	}

	if !r.Status.IsValid() {
		return crm.ErrInvalidPurchaseOrderStatus
	}

	if r.CurrencyCode == "" {
		r.CurrencyCode = "USD"
	}

	if r.Subtotal < 0 || r.TaxTotal < 0 || r.GrandTotal < 0 {
		return errors.New("purchase order totals cannot be negative")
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

	items, total, err := h.repo.ListAll(
		ctx,
		&crm.FindPurchaseOrderOptions{TenantID: r.URL.Query().Get("tenant_id"), Paginator: p},
	)
	if err != nil {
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
		return newAPIStatus(http.StatusBadRequest, "invalid request body"), StatusFailed
	}

	if err := req.Validate(); err != nil {
		return newAPIStatus(http.StatusBadRequest, err.Error()), StatusFailed
	}

	item := &crm.PurchaseOrder{
		TenantID:        req.TenantID,
		ProjectID:       req.ProjectID,
		RequisitionID:   req.RequisitionID,
		SupplierID:      req.SupplierID,
		Number:          req.Number,
		Status:          req.Status,
		CurrencyCode:    req.CurrencyCode,
		OrderDate:       req.OrderDate,
		ExpectedDate:    req.ExpectedDate,
		Subtotal:        req.Subtotal,
		TaxTotal:        req.TaxTotal,
		GrandTotal:      req.GrandTotal,
		PaymentTerms:    req.PaymentTerms,
		DeliveryAddress: req.DeliveryAddress,
		Notes:           req.Notes,
		CreatedBy:       req.CreatedBy,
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

	item := &crm.PurchaseOrder{
		ID:              id,
		TenantID:        req.TenantID,
		ProjectID:       req.ProjectID,
		RequisitionID:   req.RequisitionID,
		SupplierID:      req.SupplierID,
		Number:          req.Number,
		Status:          req.Status,
		CurrencyCode:    req.CurrencyCode,
		OrderDate:       req.OrderDate,
		ExpectedDate:    req.ExpectedDate,
		Subtotal:        req.Subtotal,
		TaxTotal:        req.TaxTotal,
		GrandTotal:      req.GrandTotal,
		PaymentTerms:    req.PaymentTerms,
		DeliveryAddress: req.DeliveryAddress,
		Notes:           req.Notes,
		CreatedBy:       req.CreatedBy,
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
