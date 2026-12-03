package server

import (
	"context"
	"errors"
	"net/http"
	"time"

	"github.com/go-chi/render"
	"github.com/google/uuid"
	"github.com/kraftedhq/build-crm/crm"
	"go.opentelemetry.io/otel/trace"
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

func (r *workActivityRequest) Validate() error {
	r.Title = sanitizeText(r.Title)
	r.Address = sanitizeText(r.Address)
	r.Description = sanitizeText(r.Description)
	r.AssignedPerson = sanitizeText(r.AssignedPerson)
	r.Notes = sanitizeText(r.Notes)
	r.PeopleInvolved = sanitizeText(r.PeopleInvolved)
	r.ToolsNeeded = sanitizeText(r.ToolsNeeded)
	r.InCharge = sanitizeText(r.InCharge)

	if err := validateRequired("work activity title", r.Title); err != nil {
		return err
	}

	if !r.Stage.IsValid() {
		return crm.ErrInvalidWorkActivityStage
	}

	if r.Position < 0 {
		return errors.New("position cannot be negative")
	}

	if r.CustomerID == uuid.Nil {
		return errors.New("customer id is required")
	}

	if r.Estimate < 0 {
		return errors.New("estimate cannot be negative")
	}

	if r.StartDate.IsZero() {
		return errors.New("start date is required")
	}

	if r.EstimatedCompletion.IsZero() {
		return errors.New("estimated completion date is required")
	}

	if r.EstimatedCompletion.Before(r.StartDate) {
		return errors.New("estimated completion date cannot be before start date")
	}

	return nil
}

func (h *workActivityHandler) listAll(
	ctx context.Context,
	span trace.Span,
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

// @Description Create a work activity.
// @Tags Work Activities
// @Accept json
// @Produce json
// @Security ApiKeyAuth
// @Param workActivity body workActivityRequest true "Work activity details"
// @Success 201 {object} workActivityResponse "Work activity created"
// @Failure 400 {object} APIStatus "Invalid request body"
// @Failure 401 {object} APIStatus "Unauthorized"
// @Failure 500 {object} APIStatus "Could not create work activity"
// @Router /v1/work-activities/ [post]
func (h *workActivityHandler) create(
	ctx context.Context,
	span trace.Span,
	logger *zap.Logger,
	w http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	req := new(workActivityRequest)
	if err := render.Bind(r, req); err != nil {
		logger.Error("invalid request body", zap.Error(err))
		return newAPIStatus(http.StatusBadRequest, "invalid request body"), StatusFailed
	}

	if err := req.Validate(); err != nil {
		return newAPIStatus(http.StatusBadRequest, err.Error()), StatusFailed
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

// @Description Fetch a work activity by reference.
// @Tags Work Activities
// @Produce json
// @Security ApiKeyAuth
// @Param reference path string true "Work activity reference"
// @Success 200 {object} workActivityResponse "Work activity fetched"
// @Failure 400 {object} APIStatus "Invalid work activity id"
// @Failure 401 {object} APIStatus "Unauthorized"
// @Failure 404 {object} APIStatus "Work activity not found"
// @Router /v1/work-activities/{reference} [get]
func (h *workActivityHandler) list(
	ctx context.Context,
	span trace.Span,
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

// @Description Update a work activity.
// @Tags Work Activities
// @Accept json
// @Produce json
// @Security ApiKeyAuth
// @Param reference path string true "Work activity reference"
// @Param workActivity body workActivityRequest true "Updated work activity details"
// @Success 200 {object} workActivityResponse "Work activity updated"
// @Failure 400 {object} APIStatus "Invalid request body or work activity id"
// @Failure 401 {object} APIStatus "Unauthorized"
// @Failure 500 {object} APIStatus "Could not update work activity"
// @Router /v1/work-activities/{reference} [patch]
func (h *workActivityHandler) update(
	ctx context.Context,
	span trace.Span,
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

	if err := req.Validate(); err != nil {
		return newAPIStatus(http.StatusBadRequest, err.Error()), StatusFailed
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

// @Description Delete a work activity.
// @Tags Work Activities
// @Produce json
// @Security ApiKeyAuth
// @Param reference path string true "Work activity reference"
// @Success 200 {object} deletedAPIResponse "Work activity deleted"
// @Failure 400 {object} APIStatus "Invalid work activity id"
// @Failure 401 {object} APIStatus "Unauthorized"
// @Failure 500 {object} APIStatus "Could not delete work activity"
// @Router /v1/work-activities/{reference} [delete]
func (h *workActivityHandler) delete(
	ctx context.Context,
	span trace.Span,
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
