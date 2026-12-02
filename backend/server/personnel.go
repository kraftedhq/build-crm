package server

import (
	"context"
	"net/http"

	"github.com/go-chi/render"
	"github.com/kraftedhq/build-crm/crm"
	"go.uber.org/zap"
)

type personnelHandler struct {
	repo crm.PersonnelRepository
}

type personnelRequest struct {
	GenericRequest
	Name       string              `json:"name"`
	Email      string              `json:"email"`
	Phone      string              `json:"phone"`
	Role       string              `json:"role"`
	JobTitle   string              `json:"job_title"`
	Department string              `json:"department"`
	Address    string              `json:"address"`
	Status     crm.PersonnelStatus `json:"status"`
	Notes      string              `json:"notes"`
}

func (h *personnelHandler) listAll(
	ctx context.Context,
	logger *zap.Logger,
	w http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	p := crm.PaginatorFromRequest(r)

	items, total, err := h.repo.ListAll(ctx, &crm.FindPersonnelOptions{Paginator: p})
	if err != nil {
		return newAPIStatus(
			http.StatusInternalServerError,
			"could not fetch personnel",
		), StatusFailed
	}

	return personnelListResponse{
		Personnel: items,
		Meta:      pagingMeta(p, total),
		APIStatus: newAPIStatus(http.StatusOK, "personnel fetched"),
	}, StatusSuccess
}

func (h *personnelHandler) create(
	ctx context.Context,
	logger *zap.Logger,
	w http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	req := new(personnelRequest)
	if err := render.Bind(r, req); err != nil {
		logger.Error("invalid request body", zap.Error(err))
		return newAPIStatus(http.StatusBadRequest, "invalid request body"), StatusFailed
	}

	item := &crm.Personnel{
		Name:       req.Name,
		Email:      req.Email,
		Phone:      req.Phone,
		Role:       req.Role,
		JobTitle:   req.JobTitle,
		Department: req.Department,
		Address:    req.Address,
		Status:     req.Status,
		Notes:      req.Notes,
	}

	created, err := h.repo.Create(ctx, item)
	if err != nil {
		return newAPIStatus(
			http.StatusInternalServerError,
			"could not create personnel",
		), StatusFailed
	}

	return personnelResponse{
		Personnel: created,
		APIStatus: newAPIStatus(http.StatusCreated, "personnel created"),
	}, StatusSuccess
}

func (h *personnelHandler) list(
	ctx context.Context,
	logger *zap.Logger,
	w http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	id, err := parseResourceID(r)
	if err != nil {
		return newAPIStatus(http.StatusBadRequest, "invalid personnel id"), StatusFailed
	}

	item, err := h.repo.List(ctx, &crm.FindPersonnelOptions{ID: id})
	if err != nil {
		return newAPIStatus(http.StatusNotFound, "personnel not found"), StatusFailed
	}

	return personnelResponse{
		Personnel: item,
		APIStatus: newAPIStatus(http.StatusOK, "personnel fetched"),
	}, StatusSuccess
}

func (h *personnelHandler) update(
	ctx context.Context,
	logger *zap.Logger,
	w http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	id, err := parseResourceID(r)
	if err != nil {
		return newAPIStatus(http.StatusBadRequest, "invalid personnel id"), StatusFailed
	}

	req := new(personnelRequest)
	if err := render.Bind(r, req); err != nil {
		logger.Error("invalid request body", zap.Error(err))
		return newAPIStatus(http.StatusBadRequest, "invalid request body"), StatusFailed
	}

	item := &crm.Personnel{
		ID:         id,
		Name:       req.Name,
		Email:      req.Email,
		Phone:      req.Phone,
		Role:       req.Role,
		JobTitle:   req.JobTitle,
		Department: req.Department,
		Address:    req.Address,
		Status:     req.Status,
		Notes:      req.Notes,
	}

	updated, err := h.repo.Update(ctx, item)
	if err != nil {
		return newAPIStatus(
			http.StatusInternalServerError,
			"could not update personnel",
		), StatusFailed
	}

	return personnelResponse{
		Personnel: updated,
		APIStatus: newAPIStatus(http.StatusOK, "personnel updated"),
	}, StatusSuccess
}

func (h *personnelHandler) delete(
	ctx context.Context,
	logger *zap.Logger,
	w http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	id, err := parseResourceID(r)
	if err != nil {
		return newAPIStatus(http.StatusBadRequest, "invalid personnel id"), StatusFailed
	}

	if err := h.repo.Delete(ctx, id); err != nil {
		return newAPIStatus(
			http.StatusInternalServerError,
			"could not delete personnel",
		), StatusFailed
	}

	return deletedAPIResponse{
		APIStatus: newAPIStatus(http.StatusOK, "personnel deleted"),
	}, StatusSuccess
}
