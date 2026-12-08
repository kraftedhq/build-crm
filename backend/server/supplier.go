package server

import (
	"context"
	"net/http"

	"github.com/go-chi/render"
	"github.com/kraftedhq/build-crm/crm"
	"go.opentelemetry.io/otel/trace"
	"go.uber.org/zap"
)

type supplierHandler struct {
	repo crm.SupplierRepository
}

type supplierRequest struct {
	GenericRequest
	Name          string             `json:"name"`
	ContactName   string             `json:"contact_name"`
	EmailAddress  string             `json:"email_address"`
	PhoneNumber   string             `json:"phone_number"`
	StreetAddress string             `json:"street_address"`
	City          string             `json:"city"`
	Province      string             `json:"province"`
	PostalCode    string             `json:"postal_code"`
	TaxNumber     string             `json:"tax_number"`
	Status        crm.SupplierStatus `json:"status"`
	Notes         string             `json:"notes"`
}

func (r *supplierRequest) Validate() error {
	r.Name = sanitizeText(r.Name)
	r.ContactName = sanitizeText(r.ContactName)
	r.EmailAddress = normalizeEmail(r.EmailAddress)
	r.PhoneNumber = sanitizeText(r.PhoneNumber)
	r.StreetAddress = sanitizeText(r.StreetAddress)
	r.City = sanitizeText(r.City)
	r.Province = sanitizeText(r.Province)
	r.PostalCode = sanitizeText(r.PostalCode)
	r.TaxNumber = sanitizeText(r.TaxNumber)
	r.Notes = sanitizeText(r.Notes)

	if err := validateRequired("supplier name", r.Name); err != nil {
		return err
	}

	if !r.Status.IsValid() {
		return crm.ErrInvalidSupplierStatus
	}

	return validateEmail("email address", r.EmailAddress)
}

func (h *supplierHandler) listAll(
	ctx context.Context,
	span trace.Span,
	logger *zap.Logger,
	w http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	p := crm.PaginatorFromRequest(r)

	options := &crm.FindSupplierOptions{
		Name:      r.URL.Query().Get("name"),
		Paginator: p,
	}

	if statusParam := r.URL.Query().Get("status"); statusParam != "" {
		status, err := crm.ParseSupplierStatus(statusParam)
		if err != nil {
			return newAPIStatus(http.StatusBadRequest, "invalid supplier status"), StatusFailed
		}

		options.Status = status
	}

	items, total, err := h.repo.ListAll(ctx, options)
	if err != nil {
		logger.Error("could not list suppliers", zap.Error(err))

		return newAPIStatus(
			http.StatusInternalServerError,
			"could not fetch suppliers",
		), StatusFailed
	}

	return supplierListResponse{
		Suppliers: items,
		Meta:      pagingMeta(p, total),
		APIStatus: newAPIStatus(http.StatusOK, "suppliers fetched"),
	}, StatusSuccess
}

// @Description Create a supplier.
// @Tags Suppliers
// @Accept json
// @Produce json
// @Security ApiKeyAuth
// @Param supplier body supplierRequest true "Supplier details"
// @Success 201 {object} supplierResponse "Supplier created"
// @Failure 400 {object} APIStatus "Invalid request body"
// @Failure 401 {object} APIStatus "Unauthorized"
// @Failure 500 {object} APIStatus "Could not create supplier"
// @Router /v1/suppliers/ [post]
func (h *supplierHandler) create(
	ctx context.Context,
	span trace.Span,
	logger *zap.Logger,
	w http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	req := new(supplierRequest)
	if err := render.Bind(r, req); err != nil {
		logger.Error("invalid request body", zap.Error(err))
		return newAPIStatus(http.StatusBadRequest, "invalid request body"), StatusFailed
	}

	if err := req.Validate(); err != nil {
		return newAPIStatus(http.StatusBadRequest, err.Error()), StatusFailed
	}

	item := &crm.Supplier{
		Name:          req.Name,
		ContactName:   req.ContactName,
		EmailAddress:  req.EmailAddress,
		PhoneNumber:   req.PhoneNumber,
		StreetAddress: req.StreetAddress,
		City:          req.City,
		Province:      req.Province,
		PostalCode:    req.PostalCode,
		TaxNumber:     req.TaxNumber,
		Status:        req.Status,
		Notes:         req.Notes,
	}

	created, err := h.repo.Create(ctx, item)
	if err != nil {
		logger.Error("could not create supplier", zap.Error(err))

		return newAPIStatus(
			http.StatusInternalServerError,
			"could not create supplier",
		), StatusFailed
	}

	return supplierResponse{
		Supplier:  created,
		APIStatus: newAPIStatus(http.StatusCreated, "supplier created"),
	}, StatusSuccess
}

// @Description Fetch a supplier by reference.
// @Tags Suppliers
// @Produce json
// @Security ApiKeyAuth
// @Param reference path string true "Supplier reference"
// @Success 200 {object} supplierResponse "Supplier fetched"
// @Failure 400 {object} APIStatus "Invalid supplier id"
// @Failure 401 {object} APIStatus "Unauthorized"
// @Failure 404 {object} APIStatus "Supplier not found"
// @Router /v1/suppliers/{reference} [get]
func (h *supplierHandler) list(
	ctx context.Context,
	span trace.Span,
	logger *zap.Logger,
	w http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	id, err := parseResourceID(r)
	if err != nil {
		return newAPIStatus(http.StatusBadRequest, "invalid supplier id"), StatusFailed
	}

	item, err := h.repo.List(ctx, &crm.FindSupplierOptions{ID: id})
	if err != nil {
		return newAPIStatus(http.StatusNotFound, "supplier not found"), StatusFailed
	}

	return supplierResponse{
		Supplier:  item,
		APIStatus: newAPIStatus(http.StatusOK, "supplier fetched"),
	}, StatusSuccess
}

// @Description Update a supplier.
// @Tags Suppliers
// @Accept json
// @Produce json
// @Security ApiKeyAuth
// @Param reference path string true "Supplier reference"
// @Param supplier body supplierRequest true "Updated supplier details"
// @Success 200 {object} supplierResponse "Supplier updated"
// @Failure 400 {object} APIStatus "Invalid request body or supplier id"
// @Failure 401 {object} APIStatus "Unauthorized"
// @Failure 500 {object} APIStatus "Could not update supplier"
// @Router /v1/suppliers/{reference} [patch]
func (h *supplierHandler) update(
	ctx context.Context,
	span trace.Span,
	logger *zap.Logger,
	w http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	id, err := parseResourceID(r)
	if err != nil {
		return newAPIStatus(http.StatusBadRequest, "invalid supplier id"), StatusFailed
	}

	req := new(supplierRequest)
	if err := render.Bind(r, req); err != nil {
		logger.Error("invalid request body", zap.Error(err))
		return newAPIStatus(http.StatusBadRequest, "invalid request body"), StatusFailed
	}

	if err := req.Validate(); err != nil {
		return newAPIStatus(http.StatusBadRequest, err.Error()), StatusFailed
	}

	item := &crm.Supplier{
		ID:            id,
		Name:          req.Name,
		ContactName:   req.ContactName,
		EmailAddress:  req.EmailAddress,
		PhoneNumber:   req.PhoneNumber,
		StreetAddress: req.StreetAddress,
		City:          req.City,
		Province:      req.Province,
		PostalCode:    req.PostalCode,
		TaxNumber:     req.TaxNumber,
		Status:        req.Status,
		Notes:         req.Notes,
	}

	updated, err := h.repo.Update(ctx, item)
	if err != nil {
		logger.Error("could not update supplier", zap.Error(err))

		return newAPIStatus(
			http.StatusInternalServerError,
			"could not update supplier",
		), StatusFailed
	}

	return supplierResponse{
		Supplier:  updated,
		APIStatus: newAPIStatus(http.StatusOK, "supplier updated"),
	}, StatusSuccess
}

// @Description Delete a supplier.
// @Tags Suppliers
// @Produce json
// @Security ApiKeyAuth
// @Param reference path string true "Supplier reference"
// @Success 200 {object} deletedAPIResponse "Supplier deleted"
// @Failure 400 {object} APIStatus "Invalid supplier id"
// @Failure 401 {object} APIStatus "Unauthorized"
// @Failure 500 {object} APIStatus "Could not delete supplier"
// @Router /v1/suppliers/{reference} [delete]
func (h *supplierHandler) delete(
	ctx context.Context,
	span trace.Span,
	logger *zap.Logger,
	w http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	id, err := parseResourceID(r)
	if err != nil {
		return newAPIStatus(http.StatusBadRequest, "invalid supplier id"), StatusFailed
	}

	if err := h.repo.Delete(ctx, id); err != nil {
		logger.Error("could not delete supplier", zap.Error(err))

		return newAPIStatus(
			http.StatusInternalServerError,
			"could not delete supplier",
		), StatusFailed
	}

	return deletedAPIResponse{
		APIStatus: newAPIStatus(http.StatusOK, "supplier deleted"),
	}, StatusSuccess
}
