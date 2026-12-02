package server

import (
	"context"
	"net/http"

	"github.com/go-chi/render"
	"github.com/kraftedhq/build-crm/crm"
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

func (h *warehouseHandler) listAll(
	ctx context.Context,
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

func (h *warehouseHandler) create(
	ctx context.Context,
	logger *zap.Logger,
	w http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	req := new(warehouseRequest)
	if err := render.Bind(r, req); err != nil {
		logger.Error("invalid request body", zap.Error(err))
		return newAPIStatus(http.StatusBadRequest, "invalid request body"), StatusFailed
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

func (h *warehouseHandler) update(
	ctx context.Context,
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

func (h *warehouseHandler) delete(
	ctx context.Context,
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

func (h *warehouseHandler) list(
	ctx context.Context,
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
