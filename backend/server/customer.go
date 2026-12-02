package server

import (
	"context"
	"net/http"

	"github.com/go-chi/render"
	"github.com/kraftedhq/build-crm/crm"
	"go.uber.org/zap"
)

type customerHandler struct {
	repo crm.CustomerRepository
}

type customerRequest struct {
	GenericRequest
	FirstName     string             `json:"first_name"`
	OtherName     string             `json:"other_name"`
	PhoneNumber   string             `json:"phone_number"`
	StreetAddress string             `json:"street_address"`
	Status        crm.CustomerStatus `json:"status"`
	PostalCode    string             `json:"postal_code"`
	EmailAddress  string             `json:"email_address"`
	City          string             `json:"city"`
	Province      string             `json:"province"`
}

func (h *customerHandler) listAll(
	ctx context.Context,
	logger *zap.Logger,
	w http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	p := crm.PaginatorFromRequest(r)

	items, total, err := h.repo.ListAll(ctx, &crm.FindCustomerOptions{Paginator: p})
	if err != nil {
		logger.Error("could not list customers", zap.Error(err))

		return newAPIStatus(
			http.StatusInternalServerError,
			"could not fetch customers",
		), StatusFailed
	}

	return customerListResponse{
		Customers: items,
		Meta:      pagingMeta(p, total),
		APIStatus: newAPIStatus(http.StatusOK, "customers fetched"),
	}, StatusSuccess
}

func (h *customerHandler) create(
	ctx context.Context,
	logger *zap.Logger,
	w http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	req := new(customerRequest)
	if err := render.Bind(r, req); err != nil {
		logger.Error("invalid request body", zap.Error(err))
		return newAPIStatus(http.StatusBadRequest, "invalid request body"), StatusFailed
	}

	item := &crm.Customer{
		FirstName:     req.FirstName,
		OtherName:     req.OtherName,
		PhoneNumber:   req.PhoneNumber,
		StreetAddress: req.StreetAddress,
		Status:        req.Status,
		PostalCode:    req.PostalCode,
		EmailAddress:  req.EmailAddress,
		City:          req.City,
		Province:      req.Province,
	}

	created, err := h.repo.Create(ctx, item)
	if err != nil {
		logger.Error("could not create customer", zap.Error(err))

		return newAPIStatus(
			http.StatusInternalServerError,
			"could not create customer",
		), StatusFailed
	}

	return customerResponse{
		Customer:  created,
		APIStatus: newAPIStatus(http.StatusCreated, "customer created"),
	}, StatusSuccess
}

func (h *customerHandler) list(
	ctx context.Context,
	logger *zap.Logger,
	w http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	id, err := parseResourceID(r)
	if err != nil {
		return newAPIStatus(http.StatusBadRequest, "invalid customer id"), StatusFailed
	}

	item, err := h.repo.List(ctx, &crm.FindCustomerOptions{ID: id})
	if err != nil {
		return newAPIStatus(http.StatusNotFound, "customer not found"), StatusFailed
	}

	return customerResponse{
		Customer:  item,
		APIStatus: newAPIStatus(http.StatusOK, "customer fetched"),
	}, StatusSuccess
}

func (h *customerHandler) update(
	ctx context.Context,
	logger *zap.Logger,
	w http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	id, err := parseResourceID(r)
	if err != nil {
		return newAPIStatus(http.StatusBadRequest, "invalid customer id"), StatusFailed
	}

	req := new(customerRequest)
	if err := render.Bind(r, req); err != nil {
		logger.Error("invalid request body", zap.Error(err))
		return newAPIStatus(http.StatusBadRequest, "invalid request body"), StatusFailed
	}

	item := &crm.Customer{
		ID:            id,
		FirstName:     req.FirstName,
		OtherName:     req.OtherName,
		PhoneNumber:   req.PhoneNumber,
		StreetAddress: req.StreetAddress,
		Status:        req.Status,
		PostalCode:    req.PostalCode,
		EmailAddress:  req.EmailAddress,
		City:          req.City,
		Province:      req.Province,
	}

	updated, err := h.repo.Update(ctx, item)
	if err != nil {
		return newAPIStatus(
			http.StatusInternalServerError,
			"could not update customer",
		), StatusFailed
	}

	return customerResponse{
		Customer:  updated,
		APIStatus: newAPIStatus(http.StatusOK, "customer updated"),
	}, StatusSuccess
}

func (h *customerHandler) delete(
	ctx context.Context,
	logger *zap.Logger,
	w http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	id, err := parseResourceID(r)
	if err != nil {
		return newAPIStatus(http.StatusBadRequest, "invalid customer id"), StatusFailed
	}

	if err := h.repo.Delete(ctx, id); err != nil {
		return newAPIStatus(
			http.StatusInternalServerError,
			"could not delete customer",
		), StatusFailed
	}

	return deletedAPIResponse{
		APIStatus: newAPIStatus(http.StatusOK, "customer deleted"),
	}, StatusSuccess
}
