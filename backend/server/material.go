package server

import (
	"context"
	"net/http"

	"github.com/go-chi/render"
	"github.com/kraftedhq/build-crm/crm"
	"go.uber.org/zap"
)

type materialHandler struct {
	repo crm.MaterialRepository
}

type materialRequest struct {
	GenericRequest
	Name     string  `json:"name"`
	UnitCost float64 `json:"unit_cost"`
}

func (h *materialHandler) listAll(
	ctx context.Context,
	logger *zap.Logger,
	w http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	p := crm.PaginatorFromRequest(r)

	items, total, err := h.repo.ListAll(ctx, &crm.FindMaterialOptions{Paginator: p})
	if err != nil {
		return newAPIStatus(
			http.StatusInternalServerError,
			"could not fetch materials",
		), StatusFailed
	}

	return materialListResponse{
		Materials: items,
		Meta:      pagingMeta(p, total),
		APIStatus: newAPIStatus(http.StatusOK, "materials fetched"),
	}, StatusSuccess
}

func (h *materialHandler) create(
	ctx context.Context,
	logger *zap.Logger,
	w http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	req := new(materialRequest)
	if err := render.Bind(r, req); err != nil {
		logger.Error("invalid request body", zap.Error(err))
		return newAPIStatus(http.StatusBadRequest, "invalid request body"), StatusFailed
	}

	item := &crm.Material{
		Name:     req.Name,
		UnitCost: req.UnitCost,
	}

	created, err := h.repo.Create(ctx, item)
	if err != nil {
		return newAPIStatus(
			http.StatusInternalServerError,
			"could not create material",
		), StatusFailed
	}

	return materialResponse{
		Material:  created,
		APIStatus: newAPIStatus(http.StatusCreated, "material created"),
	}, StatusSuccess
}

func (h *materialHandler) list(
	ctx context.Context,
	logger *zap.Logger,
	w http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	id, err := parseResourceID(r)
	if err != nil {
		return newAPIStatus(http.StatusBadRequest, "invalid material id"), StatusFailed
	}

	item, err := h.repo.List(ctx, &crm.FindMaterialOptions{ID: id})
	if err != nil {
		return newAPIStatus(http.StatusNotFound, "material not found"), StatusFailed
	}

	return materialResponse{
		Material:  item,
		APIStatus: newAPIStatus(http.StatusOK, "material fetched"),
	}, StatusSuccess
}

func (h *materialHandler) update(
	ctx context.Context,
	logger *zap.Logger,
	w http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	id, err := parseResourceID(r)
	if err != nil {
		return newAPIStatus(http.StatusBadRequest, "invalid material id"), StatusFailed
	}

	req := new(materialRequest)
	if err := render.Bind(r, req); err != nil {
		logger.Error("invalid request body", zap.Error(err))
		return newAPIStatus(http.StatusBadRequest, "invalid request body"), StatusFailed
	}

	item := &crm.Material{
		ID:       id,
		Name:     req.Name,
		UnitCost: req.UnitCost,
	}

	updated, err := h.repo.Update(ctx, item)
	if err != nil {
		return newAPIStatus(
			http.StatusInternalServerError,
			"could not update material",
		), StatusFailed
	}

	return materialResponse{
		Material:  updated,
		APIStatus: newAPIStatus(http.StatusOK, "material updated"),
	}, StatusSuccess
}

func (h *materialHandler) delete(
	ctx context.Context,
	logger *zap.Logger,
	w http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	id, err := parseResourceID(r)
	if err != nil {
		return newAPIStatus(http.StatusBadRequest, "invalid material id"), StatusFailed
	}

	if err := h.repo.Delete(ctx, id); err != nil {
		return newAPIStatus(
			http.StatusInternalServerError,
			"could not delete material",
		), StatusFailed
	}

	return deletedAPIResponse{
		APIStatus: newAPIStatus(http.StatusOK, "material deleted"),
	}, StatusSuccess
}
