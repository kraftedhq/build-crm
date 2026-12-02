package server

import (
	"context"
	"net/http"
	"time"

	"github.com/go-chi/render"
	"github.com/google/uuid"
	"github.com/kraftedhq/build-crm/crm"
	"go.uber.org/zap"
)

type workActivityHandler struct {
	repo crm.WorkActivityRepository
}

type workActivityRequest struct {
	GenericRequest
	Title               string                `json:"title"`
	Stage               crm.WorkActivityStage `json:"stage"`
	Position            int                   `json:"position"`
	CustomerID          uuid.UUID             `json:"customer_id"`
	Address             string                `json:"address"`
	Description         string                `json:"description"`
	AssignedPerson      string                `json:"assigned_person"`
	Estimate            float64               `json:"estimate"`
	Notes               string                `json:"notes"`
	PeopleInvolved      string                `json:"people_involved"`
	ToolsNeeded         string                `json:"tools_needed"`
	InCharge            string                `json:"in_charge"`
	StartDate           time.Time             `json:"start_date"`
	EstimatedCompletion time.Time             `json:"estimated_completion_date"`
}

func (h *workActivityHandler) listAll(
	ctx context.Context,
	logger *zap.Logger,
	w http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	p := crm.PaginatorFromRequest(r)

	items, total, err := h.repo.ListAll(ctx)
	if err != nil {
		return newAPIStatus(
			http.StatusInternalServerError,
			"could not fetch work activities",
		), StatusFailed
	}

	return workActivityListResponse{
		WorkActivities: items,
		Meta:           pagingMeta(p, total),
		APIStatus:      newAPIStatus(http.StatusOK, "work activities fetched"),
	}, StatusSuccess
}

func (h *workActivityHandler) create(
	ctx context.Context,
	logger *zap.Logger,
	w http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	req := new(workActivityRequest)
	if err := render.Bind(r, req); err != nil {
		logger.Error("invalid request body", zap.Error(err))
		return newAPIStatus(http.StatusBadRequest, "invalid request body"), StatusFailed
	}

	item := &crm.WorkActivity{
		Title:               req.Title,
		Stage:               req.Stage,
		Position:            req.Position,
		CustomerID:          req.CustomerID,
		Address:             req.Address,
		Description:         req.Description,
		AssignedPerson:      req.AssignedPerson,
		Estimate:            req.Estimate,
		Notes:               req.Notes,
		PeopleInvolved:      req.PeopleInvolved,
		ToolsNeeded:         req.ToolsNeeded,
		InCharge:            req.InCharge,
		StartDate:           req.StartDate,
		EstimatedCompletion: req.EstimatedCompletion,
	}

	created, err := h.repo.Create(ctx, item)
	if err != nil {
		return newAPIStatus(
			http.StatusInternalServerError,
			"could not create work activity",
		), StatusFailed
	}

	return workActivityResponse{
		WorkActivity: created,
		APIStatus:    newAPIStatus(http.StatusCreated, "work activity created"),
	}, StatusSuccess
}

func (h *workActivityHandler) list(
	ctx context.Context,
	logger *zap.Logger,
	w http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	id, err := parseResourceID(r)
	if err != nil {
		return newAPIStatus(http.StatusBadRequest, "invalid work activity id"), StatusFailed
	}

	item, err := h.repo.List(ctx, id)
	if err != nil {
		return newAPIStatus(http.StatusNotFound, "work activity not found"), StatusFailed
	}

	return workActivityResponse{
		WorkActivity: item,
		APIStatus:    newAPIStatus(http.StatusOK, "work activity fetched"),
	}, StatusSuccess
}

func (h *workActivityHandler) update(
	ctx context.Context,
	logger *zap.Logger,
	w http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	id, err := parseResourceID(r)
	if err != nil {
		return newAPIStatus(http.StatusBadRequest, "invalid work activity id"), StatusFailed
	}

	req := new(workActivityRequest)
	if err := render.Bind(r, req); err != nil {
		logger.Error("invalid request body", zap.Error(err))
		return newAPIStatus(http.StatusBadRequest, "invalid request body"), StatusFailed
	}

	item := &crm.WorkActivity{
		ID:                  id,
		Title:               req.Title,
		Stage:               req.Stage,
		Position:            req.Position,
		CustomerID:          req.CustomerID,
		Address:             req.Address,
		Description:         req.Description,
		AssignedPerson:      req.AssignedPerson,
		Estimate:            req.Estimate,
		Notes:               req.Notes,
		PeopleInvolved:      req.PeopleInvolved,
		ToolsNeeded:         req.ToolsNeeded,
		InCharge:            req.InCharge,
		StartDate:           req.StartDate,
		EstimatedCompletion: req.EstimatedCompletion,
	}

	updated, err := h.repo.Update(ctx, item)
	if err != nil {
		return newAPIStatus(
			http.StatusInternalServerError,
			"could not update work activity",
		), StatusFailed
	}

	return workActivityResponse{
		WorkActivity: updated,
		APIStatus:    newAPIStatus(http.StatusOK, "work activity updated"),
	}, StatusSuccess
}

func (h *workActivityHandler) delete(
	ctx context.Context,
	logger *zap.Logger,
	w http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	id, err := parseResourceID(r)
	if err != nil {
		return newAPIStatus(http.StatusBadRequest, "invalid work activity id"), StatusFailed
	}

	if err := h.repo.Delete(ctx, id); err != nil {
		return newAPIStatus(
			http.StatusInternalServerError,
			"could not delete work activity",
		), StatusFailed
	}

	return deletedAPIResponse{
		APIStatus: newAPIStatus(http.StatusOK, "work activity deleted"),
	}, StatusSuccess
}
