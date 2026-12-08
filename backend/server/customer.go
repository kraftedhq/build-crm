package server

import (
	"context"
	"net/http"

	"github.com/go-chi/render"
	"github.com/kraftedhq/build-crm/crm"
	"go.opentelemetry.io/otel/trace"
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

func (r *customerRequest) Validate() error {
	r.FirstName = sanitizeText(r.FirstName)
	r.OtherName = sanitizeText(r.OtherName)
	r.PhoneNumber = sanitizeText(r.PhoneNumber)
	r.StreetAddress = sanitizeText(r.StreetAddress)
	r.PostalCode = sanitizeText(r.PostalCode)
	r.EmailAddress = normalizeEmail(r.EmailAddress)
	r.City = sanitizeText(r.City)
	r.Province = sanitizeText(r.Province)

	if err := validateRequired("first name", r.FirstName); err != nil {
		return err
	}

	if r.Status == "" {
		r.Status = crm.CustomerStatusACTIVE
	}

	if !r.Status.IsValid() {
		return crm.ErrInvalidCustomerStatus
	}

	return validateEmail("email address", r.EmailAddress)
}

// @Description List customers with pagination.
// @Tags Customers
// @Produce json
// @Security ApiKeyAuth
// @Param page query int false "Page number"
// @Param per_page query int false "Items per page"
// @Success 200 {object} customerListResponse "Customers fetched"
// @Failure 401 {object} APIStatus "Unauthorized"
// @Failure 500 {object} APIStatus "Could not fetch customers"
// @Router /v1/customers/ [get]
func (h *customerHandler) listAll(
	ctx context.Context,
	span trace.Span,
	logger *zap.Logger,
	w http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	p := crm.PaginatorFromRequest(r)
	options := &crm.FindCustomerOptions{Paginator: p, Search: r.URL.Query().Get("search")}

	if statusParam := r.URL.Query().Get("status"); statusParam != "" {
		status, err := crm.ParseCustomerStatus(statusParam)
		if err != nil {
			return newAPIStatus(http.StatusBadRequest, err.Error()), StatusFailed
		}

		options.Status = status
	}

	items, total, err := h.repo.ListAll(ctx, options)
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

// @Description Create a new customer.
// @Tags Customers
// @Accept json
// @Produce json
// @Security ApiKeyAuth
// @Param customer body customerRequest true "Customer details"
// @Success 201 {object} customerResponse "Customer created"
// @Failure 400 {object} APIStatus "Invalid request body"
// @Failure 401 {object} APIStatus "Unauthorized"
// @Failure 500 {object} APIStatus "Could not create customer"
// @Router /v1/customers/ [post]
func (h *customerHandler) create(
	ctx context.Context,
	span trace.Span,
	logger *zap.Logger,
	w http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	req := new(customerRequest)
	if err := render.Bind(r, req); err != nil {
		logger.Error("invalid request body", zap.Error(err))
		return newAPIStatus(http.StatusBadRequest, "invalid request body"), StatusFailed
	}

	if err := req.Validate(); err != nil {
		return newAPIStatus(http.StatusBadRequest, err.Error()), StatusFailed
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

// @Description Fetch a customer by reference.
// @Tags Customers
// @Produce json
// @Security ApiKeyAuth
// @Param reference path string true "Customer reference"
// @Success 200 {object} customerResponse "Customer fetched"
// @Failure 400 {object} APIStatus "Invalid customer id"
// @Failure 401 {object} APIStatus "Unauthorized"
// @Failure 404 {object} APIStatus "Customer not found"
// @Router /v1/customers/{reference} [get]
func (h *customerHandler) list(
	ctx context.Context,
	span trace.Span,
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

// @Description Update a customer.
// @Tags Customers
// @Accept json
// @Produce json
// @Security ApiKeyAuth
// @Param reference path string true "Customer reference"
// @Param customer body customerRequest true "Updated customer details"
// @Success 200 {object} customerResponse "Customer updated"
// @Failure 400 {object} APIStatus "Invalid request body or customer id"
// @Failure 401 {object} APIStatus "Unauthorized"
// @Failure 500 {object} APIStatus "Could not update customer"
// @Router /v1/customers/{reference} [patch]
func (h *customerHandler) update(
	ctx context.Context,
	span trace.Span,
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

	if err := req.Validate(); err != nil {
		return newAPIStatus(http.StatusBadRequest, err.Error()), StatusFailed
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

// @Description Delete a customer.
// @Tags Customers
// @Produce json
// @Security ApiKeyAuth
// @Param reference path string true "Customer reference"
// @Success 200 {object} deletedAPIResponse "Customer deleted"
// @Failure 400 {object} APIStatus "Invalid customer id"
// @Failure 401 {object} APIStatus "Unauthorized"
// @Failure 500 {object} APIStatus "Could not delete customer"
// @Router /v1/customers/{reference} [delete]
func (h *customerHandler) delete(
	ctx context.Context,
	span trace.Span,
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
