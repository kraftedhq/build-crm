package server

import (
	"context"
	"net/http"

	"github.com/go-chi/render"
	"github.com/kraftedhq/build-crm/crm"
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

func (h *supplierHandler) listAll(
	ctx context.Context,
	logger *zap.Logger,
	w http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	p := crm.PaginatorFromRequest(r)

	items, total, err := h.repo.ListAll(ctx, &crm.FindSupplierOptions{Paginator: p})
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

func (h *supplierHandler) create(
	ctx context.Context,
	logger *zap.Logger,
	w http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	req := new(supplierRequest)
	if err := render.Bind(r, req); err != nil {
		logger.Error("invalid request body", zap.Error(err))
		return newAPIStatus(http.StatusBadRequest, "invalid request body"), StatusFailed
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

func (h *supplierHandler) list(
	ctx context.Context,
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

func (h *supplierHandler) update(
	ctx context.Context,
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

func (h *supplierHandler) delete(
	ctx context.Context,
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
