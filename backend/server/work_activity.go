package server

import (
	"context"
	"errors"
	"net/http"
	"sort"
	"strings"
	"time"

	"github.com/go-chi/render"
	"github.com/google/uuid"
	"github.com/kraftedhq/build-crm/crm"
	"go.opentelemetry.io/otel/trace"
	"go.uber.org/zap"
)

type workActivityHandler struct {
	repo       crm.WorkActivityRepository
	columnRepo crm.WorkActivityColumnRepository
}

type workActivityBoardResponse struct {
	Data []workActivityBoardColumn `json:"data"`
	APIStatus
}

type workActivityBoardColumn struct {
	Number     string                      `json:"id"`
	Name       string                      `json:"name"`
	Stage      crm.WorkActivityStage       `json:"stage"`
	Position   int                         `json:"position"`
	Activities []workActivityBoardActivity `json:"activities"`
}

type workActivityBoardActivity struct {
	*crm.WorkActivity
}

var defaultWorkActivityColumns = []struct {
	name  string
	stage crm.WorkActivityStage
}{
	{name: "Planned", stage: crm.WorkActivityStagePLANNED},
	{name: "In progress", stage: crm.WorkActivityStageINPROGRESS},
	{name: "Done", stage: crm.WorkActivityStageDONE},
	{name: "On hold", stage: crm.WorkActivityStageONHOLD},
}

type workActivityRequest struct {
	GenericRequest
	Title               string                `json:"title"`
	Stage               crm.WorkActivityStage `json:"stage"`
	Position            int                   `json:"position"`
	ProjectID           string                `json:"project_id"`
	CustomerID          uuid.UUID             `json:"customer_id"`
	CustomerNumber      string                `json:"customer_number"`
	Address             string                `json:"address"`
	Description         string                `json:"description"`
	AssignedPerson      string                `json:"assigned_person"`
	Estimate            float64               `json:"estimate"`
	Notes               string                `json:"notes"`
	PeopleInvolved      string                `json:"people_involved"`
	ToolsNeeded         string                `json:"tools_needed"`
	InCharge            string                `json:"in_charge"`
	StartDate           string                `json:"start_date"`
	EstimatedCompletion string                `json:"estimated_completion_date"`
	startDate           time.Time
	estimatedCompletion time.Time
	projectID           *uuid.UUID
}

type workActivityMoveRequest struct {
	GenericRequest
	Stage    crm.WorkActivityStage `json:"stage"`
	Position *int                  `json:"position"`
}

type workActivityColumnReorderRequest struct {
	GenericRequest
	ColumnNumbers []string `json:"column_numbers"`
}

func (r *workActivityMoveRequest) Validate() error {
	if !r.Stage.IsValid() {
		return crm.ErrInvalidWorkActivityStage
	}

	if r.Position == nil {
		return errors.New("position is required")
	}

	if *r.Position < 0 {
		return errors.New("position cannot be negative")
	}

	return nil
}

func (r *workActivityColumnReorderRequest) Validate() error {
	if len(r.ColumnNumbers) == 0 {
		return errors.New("column_numbers is required")
	}

	seen := make(map[uuid.UUID]bool, len(r.ColumnNumbers))
	for _, value := range r.ColumnNumbers {
		id, err := uuid.Parse(value)
		if err != nil {
			return errors.New("invalid column id")
		}

		if seen[id] {
			return errors.New("duplicate column id")
		}

		seen[id] = true
	}

	return nil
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
	r.ProjectID = strings.TrimSpace(r.ProjectID)

	r.projectID = nil
	if r.ProjectID != "" {
		projectID, err := uuid.Parse(r.ProjectID)
		if err != nil {
			return errors.New("invalid project id")
		}

		r.projectID = &projectID
	}

	if err := validateRequired("work activity title", r.Title); err != nil {
		return err
	}

	if !r.Stage.IsValid() {
		return crm.ErrInvalidWorkActivityStage
	}

	if r.Position < 0 {
		return errors.New("position cannot be negative")
	}

	if r.CustomerID == uuid.Nil && r.CustomerNumber != "" {
		customerID, err := uuid.Parse(r.CustomerNumber)
		if err != nil {
			return errors.New("invalid customer id")
		}

		r.CustomerID = customerID
	}

	if r.Estimate < 0 {
		return errors.New("estimate cannot be negative")
	}

	if r.StartDate == "" {
		return errors.New("start date is required")
	}

	if r.EstimatedCompletion == "" {
		return errors.New("estimated completion date is required")
	}

	startDate, err := parseWorkActivityDate(r.StartDate)
	if err != nil {
		return errors.New("start date is required")
	}

	r.startDate = startDate

	estimatedCompletion, err := parseWorkActivityDate(r.EstimatedCompletion)
	if err != nil {
		return errors.New("estimated completion date is required")
	}

	r.estimatedCompletion = estimatedCompletion

	if r.estimatedCompletion.Before(r.startDate) {
		return errors.New("estimated completion date cannot be before start date")
	}

	return nil
}

func parseWorkActivityDate(value string) (time.Time, error) {
	value = strings.TrimSpace(value)
	if value == "" {
		return time.Time{}, errors.New("date is required")
	}

	for _, layout := range []string{"2006-01-02", time.RFC3339} {
		if parsed, err := time.Parse(layout, value); err == nil {
			return parsed, nil
		}
	}

	return time.Time{}, errors.New("invalid date")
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

// @Description Fetch work activities grouped into board columns.
// @Tags Work Activities
// @Produce json
// @Security ApiKeyAuth
// @Success 200 {object} workActivityBoardResponse "Work activity board fetched"
// @Failure 401 {object} APIStatus "Unauthorized"
// @Failure 500 {object} APIStatus "Could not fetch work activity board"
// @Router /v1/work-activities/board [get]
func (h *workActivityHandler) getBoard(
	ctx context.Context,
	span trace.Span,
	logger *zap.Logger,
	w http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	columns, err := h.boardColumns(ctx)
	if err != nil {
		logger.Error("could not fetch work activity board columns", zap.Error(err))
		return newAPIStatus(http.StatusInternalServerError, "could not fetch work activity board"), StatusFailed
	}

	activities, _, err := h.repo.ListAll(ctx)
	if err != nil {
		logger.Error("could not fetch work activity board activities", zap.Error(err))
		return newAPIStatus(http.StatusInternalServerError, "could not fetch work activity board"), StatusFailed
	}

	boardColumns := make([]workActivityBoardColumn, 0, len(columns))

	columnIndexes := make(map[crm.WorkActivityStage]int, len(columns))
	for _, column := range columns {
		columnIndexes[column.Stage] = len(boardColumns)
		boardColumns = append(boardColumns, workActivityBoardColumn{
			Number:     column.ID.String(),
			Name:       column.Name,
			Stage:      column.Stage,
			Position:   column.Position,
			Activities: []workActivityBoardActivity{},
		})
	}

	for _, activity := range activities {
		index, exists := columnIndexes[activity.Stage]
		if !exists {
			continue
		}

		boardColumns[index].Activities = append(boardColumns[index].Activities, workActivityBoardActivity{
			WorkActivity: activity,
		})
	}

	for index := range boardColumns {
		sort.SliceStable(boardColumns[index].Activities, func(i, j int) bool {
			return boardColumns[index].Activities[i].Position < boardColumns[index].Activities[j].Position
		})
	}

	return workActivityBoardResponse{
		Data:      boardColumns,
		APIStatus: newAPIStatus(http.StatusOK, "work activity board fetched"),
	}, StatusSuccess
}

func (h *workActivityHandler) boardColumns(ctx context.Context) ([]*crm.WorkActivityColumn, error) {
	columns, _, err := h.columnRepo.ListAll(ctx)
	if err != nil {
		return nil, err
	}

	columnsByStage := make(map[crm.WorkActivityStage]bool, len(columns))
	for _, column := range columns {
		columnsByStage[column.Stage] = true
	}

	for position, defaultColumn := range defaultWorkActivityColumns {
		if columnsByStage[defaultColumn.stage] {
			continue
		}

		created, err := h.columnRepo.Create(ctx, &crm.WorkActivityColumn{
			Name:     defaultColumn.name,
			Stage:    defaultColumn.stage,
			Position: position,
		})
		if err != nil {
			return nil, err
		}

		columns = append(columns, created)
	}

	sort.SliceStable(columns, func(i, j int) bool {
		return columns[i].Position < columns[j].Position
	})

	return columns, nil
}

// @Description Move a work activity to a board column and position.
// @Tags Work Activities
// @Accept json
// @Produce json
// @Security ApiKeyAuth
// @Param reference path string true "Work activity ID"
// @Param move body workActivityMoveRequest true "Target stage and position"
// @Success 200 {object} workActivityResponse "Work activity moved"
// @Failure 400 {object} APIStatus "Invalid move request"
// @Failure 404 {object} APIStatus "Work activity not found"
// @Failure 500 {object} APIStatus "Could not move work activity"
// @Router /v1/work-activities/board/{reference}/move [patch]
func (h *workActivityHandler) move(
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

	req := new(workActivityMoveRequest)
	if err := render.Bind(r, req); err != nil {
		logger.Warn("invalid work activity move request body", zap.Error(err))
		return newAPIStatus(http.StatusBadRequest, "invalid request body"), StatusFailed
	}

	if err := req.Validate(); err != nil {
		logger.Warn("invalid work activity move request", zap.Error(err))
		return newAPIStatus(http.StatusBadRequest, err.Error()), StatusFailed
	}

	activity, err := h.repo.List(ctx, id)
	if err != nil {
		if errors.Is(err, crm.ErrWorkActivityNotFound) {
			return newAPIStatus(http.StatusNotFound, "work activity not found"), StatusFailed
		}

		return newAPIStatus(http.StatusInternalServerError, "could not move work activity"), StatusFailed
	}

	activities, _, err := h.repo.ListAll(ctx)
	if err != nil {
		logger.Error("could not fetch work activities for move", zap.Error(err))
		return newAPIStatus(http.StatusInternalServerError, "could not move work activity"), StatusFailed
	}

	byStage := make(map[crm.WorkActivityStage][]*crm.WorkActivity)

	for _, item := range activities {
		if item.ID != id {
			byStage[item.Stage] = append(byStage[item.Stage], item)
		}
	}

	target := byStage[req.Stage]

	position := *req.Position
	if position > len(target) {
		return newAPIStatus(http.StatusBadRequest, "position is outside the target column"), StatusFailed
	}

	target = append(target, nil)
	copy(target[position+1:], target[position:])
	target[position] = activity
	byStage[req.Stage] = target

	if activity.Stage != req.Stage {
		for position, item := range byStage[activity.Stage] {
			item.Position = position
			if _, err := h.repo.Update(ctx, item); err != nil {
				logger.Error("could not update source work activity positions", zap.Error(err))
				return newAPIStatus(http.StatusInternalServerError, "could not move work activity"), StatusFailed
			}
		}
	}

	for position, item := range target {
		item.Stage = req.Stage

		item.Position = position
		if _, err := h.repo.Update(ctx, item); err != nil {
			logger.Error("could not update target work activity positions", zap.Error(err))
			return newAPIStatus(http.StatusInternalServerError, "could not move work activity"), StatusFailed
		}
	}

	return workActivityResponse{
		WorkActivity: activity,
		APIStatus:    newAPIStatus(http.StatusOK, "work activity moved"),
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
		logger.Warn("invalid work activity create request", zap.Error(err))
		return newAPIStatus(http.StatusBadRequest, err.Error()), StatusFailed
	}

	item := &crm.WorkActivity{
		Title:               req.Title,
		Stage:               req.Stage,
		Position:            req.Position,
		ProjectID:           req.projectID,
		CustomerID:          req.CustomerID,
		Address:             req.Address,
		Description:         req.Description,
		AssignedPerson:      req.AssignedPerson,
		Estimate:            req.Estimate,
		Notes:               req.Notes,
		PeopleInvolved:      req.PeopleInvolved,
		ToolsNeeded:         req.ToolsNeeded,
		InCharge:            req.InCharge,
		StartDate:           req.startDate,
		EstimatedCompletion: req.estimatedCompletion,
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
		logger.Warn("invalid work activity update request", zap.Error(err))
		return newAPIStatus(http.StatusBadRequest, err.Error()), StatusFailed
	}

	item := &crm.WorkActivity{
		ID:                  id,
		Title:               req.Title,
		Stage:               req.Stage,
		Position:            req.Position,
		ProjectID:           req.projectID,
		CustomerID:          req.CustomerID,
		Address:             req.Address,
		Description:         req.Description,
		AssignedPerson:      req.AssignedPerson,
		Estimate:            req.Estimate,
		Notes:               req.Notes,
		PeopleInvolved:      req.PeopleInvolved,
		ToolsNeeded:         req.ToolsNeeded,
		InCharge:            req.InCharge,
		StartDate:           req.startDate,
		EstimatedCompletion: req.estimatedCompletion,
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

// @Description Reorder work activity board columns.
// @Tags Work Activities
// @Accept json
// @Produce json
// @Security ApiKeyAuth
// @Param reorder body workActivityColumnReorderRequest true "New column order"
// @Success 200 {object} APIStatus "Work activity board columns reordered"
// @Failure 400 {object} APIStatus "Invalid request body"
// @Failure 401 {object} APIStatus "Unauthorized"
// @Failure 500 {object} APIStatus "Could not reorder work activity board columns"
// @Router /v1/work-activities/board/columns/reorder [patch]
func (h *workActivityHandler) reorderColumns(
	ctx context.Context,
	span trace.Span,
	logger *zap.Logger,
	w http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	req := new(workActivityColumnReorderRequest)
	if err := render.Bind(r, req); err != nil {
		logger.Warn("invalid work activity column reorder body", zap.Error(err))
		return newAPIStatus(http.StatusBadRequest, "invalid request body"), StatusFailed
	}

	if err := req.Validate(); err != nil {
		logger.Warn("invalid work activity column reorder request", zap.Error(err))
		return newAPIStatus(http.StatusBadRequest, err.Error()), StatusFailed
	}

	columns, err := h.boardColumns(ctx)
	if err != nil {
		logger.Error("could not fetch work activity board columns", zap.Error(err))
		return newAPIStatus(http.StatusInternalServerError, "could not reorder board columns"), StatusFailed
	}

	if len(req.ColumnNumbers) != len(columns) {
		return newAPIStatus(http.StatusBadRequest, "column_numbers must contain every board column"), StatusFailed
	}

	columnsByID := make(map[uuid.UUID]*crm.WorkActivityColumn, len(columns))
	for _, column := range columns {
		columnsByID[column.ID] = column
	}

	for position, value := range req.ColumnNumbers {
		id, _ := uuid.Parse(value)

		column, exists := columnsByID[id]
		if !exists {
			return newAPIStatus(http.StatusBadRequest, "unknown board column id"), StatusFailed
		}

		column.Position = position
		if _, err := h.columnRepo.Update(ctx, column); err != nil {
			logger.Error("could not update work activity board column position", zap.Error(err))
			return newAPIStatus(http.StatusInternalServerError, "could not reorder board columns"), StatusFailed
		}
	}

	return newAPIStatus(http.StatusOK, "work activity board columns reordered"), StatusSuccess
}
