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

type materialHandler struct {
	repo crm.MaterialRepository
}

type materialRequest struct {
	GenericRequest
	Name     string  `json:"name"`
	UnitCost float64 `json:"unit_cost"`
}

func (r *materialRequest) Validate() error {
	r.Name = sanitizeText(r.Name)
	if err := validateRequired("material name", r.Name); err != nil {
		return err
	}

	if r.UnitCost < 0 {
		return errors.New("unit cost cannot be negative")
	}

	return nil
}

// @Description List materials with pagination.
// @Tags Materials
// @Produce json
// @Security ApiKeyAuth
// @Param page query int false "Page number"
// @Param per_page query int false "Items per page"
// @Success 200 {object} materialListResponse "Materials fetched"
// @Failure 401 {object} APIStatus "Unauthorized"
// @Failure 500 {object} APIStatus "Could not fetch materials"
// @Router /v1/materials/ [get]
func (h *materialHandler) listAll(
	ctx context.Context,
	span trace.Span,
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

// @Description List material prices with pagination.
// @Tags Materials
// @Produce json
// @Security ApiKeyAuth
// @Param page query int false "Page number"
// @Param per_page query int false "Items per page"
// @Success 200 {object} materialPriceListResponse "Material prices fetched"
// @Failure 401 {object} APIStatus "Unauthorized"
// @Failure 500 {object} APIStatus "Could not fetch material prices"
// @Router /v1/material-prices [get]
func (h *materialHandler) listPrices(
	ctx context.Context,
	span trace.Span,
	logger *zap.Logger,
	w http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	p := crm.PaginatorFromRequest(r)

	search := r.URL.Query().Get("search")
	if search == "" {
		search = r.URL.Query().Get("query")
	}

	items, total, err := h.repo.ListAll(ctx, &crm.FindMaterialOptions{Paginator: p, Search: search})
	if err != nil {
		logger.Error("could not list material prices", zap.Error(err))
		return newAPIStatus(http.StatusInternalServerError, "could not fetch material prices"), StatusFailed
	}

	prices := make([]materialPrice, 0, len(items))
	for _, item := range items {
		prices = append(prices, materialPrice{
			ID:        item.ID.String(),
			Number:    item.ID.String(),
			Name:      item.Name,
			UnitCost:  item.UnitCost,
			CreatedAt: item.CreatedAt,
			UpdatedAt: item.UpdatedAt,
		})
	}

	return materialPriceListResponse{
		Data:      prices,
		Total:     total,
		APIStatus: newAPIStatus(http.StatusOK, "material prices fetched"),
	}, StatusSuccess
}

// @Description Create a material.
// @Tags Materials
// @Accept json
// @Produce json
// @Security ApiKeyAuth
// @Param material body materialRequest true "Material details"
// @Success 201 {object} materialResponse "Material created"
// @Failure 400 {object} APIStatus "Invalid request body"
// @Failure 401 {object} APIStatus "Unauthorized"
// @Failure 500 {object} APIStatus "Could not create material"
// @Router /v1/materials/ [post]
func (h *materialHandler) create(
	ctx context.Context,
	span trace.Span,
	logger *zap.Logger,
	w http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	req := new(materialRequest)
	if err := render.Bind(r, req); err != nil {
		logger.Error("invalid request body", zap.Error(err))
		return newAPIStatus(http.StatusBadRequest, "invalid request body"), StatusFailed
	}

	if err := req.Validate(); err != nil {
		return newAPIStatus(http.StatusBadRequest, err.Error()), StatusFailed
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

// @Description Fetch a material by reference.
// @Tags Materials
// @Produce json
// @Security ApiKeyAuth
// @Param reference path string true "Material reference"
// @Success 200 {object} materialResponse "Material fetched"
// @Failure 400 {object} APIStatus "Invalid material id"
// @Failure 401 {object} APIStatus "Unauthorized"
// @Failure 404 {object} APIStatus "Material not found"
// @Router /v1/materials/{reference} [get]
func (h *materialHandler) list(
	ctx context.Context,
	span trace.Span,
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

// @Description Update a material.
// @Tags Materials
// @Accept json
// @Produce json
// @Security ApiKeyAuth
// @Param reference path string true "Material reference"
// @Param material body materialRequest true "Updated material details"
// @Success 200 {object} materialResponse "Material updated"
// @Failure 400 {object} APIStatus "Invalid request body or material id"
// @Failure 401 {object} APIStatus "Unauthorized"
// @Failure 500 {object} APIStatus "Could not update material"
// @Router /v1/materials/{reference} [patch]
func (h *materialHandler) update(
	ctx context.Context,
	span trace.Span,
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

	if err := req.Validate(); err != nil {
		return newAPIStatus(http.StatusBadRequest, err.Error()), StatusFailed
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

// @Description Delete a material.
// @Tags Materials
// @Produce json
// @Security ApiKeyAuth
// @Param reference path string true "Material reference"
// @Success 200 {object} deletedAPIResponse "Material deleted"
// @Failure 400 {object} APIStatus "Invalid material id"
// @Failure 401 {object} APIStatus "Unauthorized"
// @Failure 500 {object} APIStatus "Could not delete material"
// @Router /v1/materials/{reference} [delete]
func (h *materialHandler) delete(
	ctx context.Context,
	span trace.Span,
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

// @Description Fetch a material price by reference.
// @Tags Materials
// @Produce json
// @Security ApiKeyAuth
// @Param reference path string true "Material reference"
// @Success 200 {object} materialPriceResponse "Material price fetched"
// @Failure 400 {object} APIStatus "Invalid material id"
// @Failure 401 {object} APIStatus "Unauthorized"
// @Failure 404 {object} APIStatus "Material not found"
// @Router /v1/material-prices/{reference} [get]
func (h *materialHandler) listPrice(
	ctx context.Context,
	span trace.Span,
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

	price := &materialPrice{
		ID:        item.ID.String(),
		Number:    item.ID.String(),
		Name:      item.Name,
		UnitCost:  item.UnitCost,
		CreatedAt: item.CreatedAt,
		UpdatedAt: item.UpdatedAt,
	}

	return materialPriceResponse{
		MaterialPrices: price,
		APIStatus:      newAPIStatus(http.StatusOK, "material price fetched"),
	}, StatusSuccess
}
