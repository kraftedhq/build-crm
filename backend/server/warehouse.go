package server

import (
	"context"
	"errors"
	"net/http"

	"github.com/go-chi/render"
	"github.com/kraftedhq/build-crm/crm"
	"go.opentelemetry.io/otel/trace"
	"go.uber.org/zap"
)

type warehouseHandler struct {
	repo crm.WarehouseRepository
}

type warehouseRequest struct {
	GenericRequest
	Name              string  `json:"name"`
	Location          string  `json:"location"`
	TotalSquareMetres float64 `json:"total_square_metres"`
}

func (r *warehouseRequest) Validate() error {
	r.Name = sanitizeText(r.Name)

	r.Location = sanitizeText(r.Location)
	if err := validateRequired("warehouse name", r.Name); err != nil {
		return err
	}

	if err := validateRequired("warehouse location", r.Location); err != nil {
		return err
	}

	if r.TotalSquareMetres < 0 {
		return errors.New("total square metres cannot be negative")
	}

	return nil
}

// @Description List warehouses with pagination.
// @Tags Warehouses
// @Produce json
// @Security ApiKeyAuth
// @Param page query int false "Page number"
// @Param per_page query int false "Items per page"
// @Success 200 {object} warehouseListResponse "Warehouses fetched"
// @Failure 401 {object} APIStatus "Unauthorized"
// @Failure 500 {object} APIStatus "Could not fetch warehouses"
// @Router /v1/warehouses/ [get]
func (h *warehouseHandler) listAll(
	ctx context.Context,
	span trace.Span,
	logger *zap.Logger,
	w http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	p := crm.PaginatorFromRequest(r)

	items, total, err := h.repo.ListAll(ctx)
	if err != nil {
		logger.Error("could not list warehouses", zap.Error(err))

		return newAPIStatus(
			http.StatusInternalServerError,
			"could not fetch warehouses",
		), StatusFailed
	}

	return warehouseListResponse{
		Warehouses: items,
		Meta:       pagingMeta(p, total),
		APIStatus:  newAPIStatus(http.StatusOK, "warehouses fetched"),
	}, StatusSuccess
}

// @Description Create a warehouse.
// @Tags Warehouses
// @Accept json
// @Produce json
// @Security ApiKeyAuth
// @Param warehouse body warehouseRequest true "Warehouse details"
// @Success 201 {object} warehouseResponse "Warehouse created"
// @Failure 400 {object} APIStatus "Invalid request body"
// @Failure 401 {object} APIStatus "Unauthorized"
// @Failure 500 {object} APIStatus "Could not create warehouse"
// @Router /v1/warehouses/ [post]
func (h *warehouseHandler) create(
	ctx context.Context,
	span trace.Span,
	logger *zap.Logger,
	w http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	req := new(warehouseRequest)
	if err := render.Bind(r, req); err != nil {
		logger.Error("invalid request body", zap.Error(err))
		return newAPIStatus(http.StatusBadRequest, "invalid request body"), StatusFailed
	}

	if err := req.Validate(); err != nil {
		return newAPIStatus(http.StatusBadRequest, err.Error()), StatusFailed
	}

	item := &crm.Warehouse{
		Name:              req.Name,
		Location:          req.Location,
		TotalSquareMetres: req.TotalSquareMetres,
	}

	created, err := h.repo.Create(ctx, item)
	if err != nil {
		logger.Error("could not create warehouse", zap.Error(err))

		return newAPIStatus(
			http.StatusInternalServerError,
			"could not create warehouse",
		), StatusFailed
	}

	return warehouseResponse{
		Warehouse: created,
		APIStatus: newAPIStatus(http.StatusCreated, "warehouse created"),
	}, StatusSuccess
}

// @Description Update a warehouse.
// @Tags Warehouses
// @Accept json
// @Produce json
// @Security ApiKeyAuth
// @Param reference path string true "Warehouse reference"
// @Param warehouse body warehouseRequest true "Updated warehouse details"
// @Success 200 {object} warehouseResponse "Warehouse updated"
// @Failure 400 {object} APIStatus "Invalid request body or warehouse id"
// @Failure 401 {object} APIStatus "Unauthorized"
// @Failure 500 {object} APIStatus "Could not update warehouse"
// @Router /v1/warehouses/{reference} [patch]
func (h *warehouseHandler) update(
	ctx context.Context,
	span trace.Span,
	logger *zap.Logger,
	w http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	id, err := parseResourceID(r)
	if err != nil {
		return newAPIStatus(http.StatusBadRequest, "invalid warehouse id"), StatusFailed
	}

	req := new(warehouseRequest)
	if err := render.Bind(r, req); err != nil {
		logger.Error("invalid request body", zap.Error(err))
		return newAPIStatus(http.StatusBadRequest, "invalid request body"), StatusFailed
	}

	if err := req.Validate(); err != nil {
		return newAPIStatus(http.StatusBadRequest, err.Error()), StatusFailed
	}

	item := &crm.Warehouse{
		ID:                id,
		Name:              req.Name,
		Location:          req.Location,
		TotalSquareMetres: req.TotalSquareMetres,
	}

	updated, err := h.repo.Update(ctx, item)
	if err != nil {
		logger.Error("could not update warehouse", zap.Error(err))

		return newAPIStatus(
			http.StatusInternalServerError,
			"could not update warehouse",
		), StatusFailed
	}

	return warehouseResponse{
		Warehouse: updated,
		APIStatus: newAPIStatus(http.StatusOK, "warehouse updated"),
	}, StatusSuccess
}

// @Description Delete a warehouse.
// @Tags Warehouses
// @Produce json
// @Security ApiKeyAuth
// @Param reference path string true "Warehouse reference"
// @Success 200 {object} deletedAPIResponse "Warehouse deleted"
// @Failure 400 {object} APIStatus "Invalid warehouse id"
// @Failure 401 {object} APIStatus "Unauthorized"
// @Failure 500 {object} APIStatus "Could not delete warehouse"
// @Router /v1/warehouses/{reference} [delete]
func (h *warehouseHandler) delete(
	ctx context.Context,
	span trace.Span,
	logger *zap.Logger,
	w http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	id, err := parseResourceID(r)
	if err != nil {
		return newAPIStatus(http.StatusBadRequest, "invalid warehouse id"), StatusFailed
	}

	if err := h.repo.Delete(ctx, id); err != nil {
		logger.Error("could not delete warehouse", zap.Error(err))

		return newAPIStatus(
			http.StatusInternalServerError,
			"could not delete warehouse",
		), StatusFailed
	}

	return deletedAPIResponse{
		APIStatus: newAPIStatus(http.StatusOK, "warehouse deleted"),
	}, StatusSuccess
}

// @Description Fetch a warehouse by reference.
// @Tags Warehouses
// @Produce json
// @Security ApiKeyAuth
// @Param reference path string true "Warehouse reference"
// @Success 200 {object} warehouseResponse "Warehouse fetched"
// @Failure 400 {object} APIStatus "Invalid warehouse id"
// @Failure 401 {object} APIStatus "Unauthorized"
// @Failure 404 {object} APIStatus "Warehouse not found"
// @Router /v1/warehouses/{reference} [get]
func (h *warehouseHandler) list(
	ctx context.Context,
	span trace.Span,
	logger *zap.Logger,
	w http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	id, err := parseResourceID(r)
	if err != nil {
		return newAPIStatus(http.StatusBadRequest, "invalid warehouse id"), StatusFailed
	}

	item, err := h.repo.List(ctx, id)
	if err != nil {
		return newAPIStatus(http.StatusNotFound, "warehouse not found"), StatusFailed
	}

	return warehouseResponse{
		Warehouse: item,
		APIStatus: newAPIStatus(http.StatusOK, "warehouse fetched"),
	}, StatusSuccess
}
