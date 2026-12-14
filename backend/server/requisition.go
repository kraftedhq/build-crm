package server

import (
	"context"
	"net/http"
	"strings"
	"time"

	"github.com/go-chi/render"
	"github.com/google/uuid"
	"github.com/kraftedhq/build-crm/crm"
	"go.opentelemetry.io/otel/trace"
	"go.uber.org/zap"
)

type requisitionHandler struct{ repo crm.RequisitionRepository }

type requisitionRequest struct {
	GenericRequest
	ProjectID    string                `json:"project_id"`
	Number       string                `json:"number"`
	Title        string                `json:"title"`
	Description  string                `json:"description"`
	Status       crm.RequisitionStatus `json:"status"`
	RequestedBy  string                `json:"requested_by"`
	ApprovedBy   string                `json:"approved_by"`
	Department   string                `json:"department"`
	RequiredDate string                `json:"required_date"`
	SubmittedAt  string                `json:"submitted_at"`
	ApprovedAt   string                `json:"approved_at"`
	Notes        string                `json:"notes"`
	Items        []crm.RequisitionItem `json:"items"`

	requiredDate *time.Time
	submittedAt  *time.Time
	approvedAt   *time.Time

	projectID uuid.UUID
}

func (r *requisitionRequest) Validate() error {
	r.Title = sanitizeText(r.Title)
	r.Description = sanitizeText(r.Description)
	r.RequestedBy = sanitizeText(r.RequestedBy)
	r.ApprovedBy = sanitizeText(r.ApprovedBy)
	r.Department = sanitizeText(r.Department)
	r.Number = sanitizeText(r.Number)

	r.Notes = sanitizeText(r.Notes)
	if err := validateRequired("requisition title", r.Title); err != nil {
		return err
	}

	if len(r.Items) == 0 {
		return crm.CRMError("at least one requisition item is required")
	}

	for i := range r.Items {
		item := &r.Items[i]
		item.Kind = strings.ToLower(strings.TrimSpace(item.Kind))
		item.Description = sanitizeText(item.Description)

		item.UnitOfMeasure = sanitizeText(item.UnitOfMeasure)
		switch item.Kind {
		case "item":
			if err := validateRequired("requisition item description", item.Description); err != nil {
				return err
			}

			if item.Quantity <= 0 {
				return crm.CRMError("requisition item quantity must be greater than zero")
			}

			if item.UnitPrice < 0 || item.TaxRate < 0 || item.TaxRate > 100 {
				return crm.CRMError("requisition item rate or tax is invalid")
			}

			if err := validateRequired("requisition item unit", item.UnitOfMeasure); err != nil {
				return err
			}
		case "header":
			if err := validateRequired("requisition header", item.Description); err != nil {
				return err
			}
		case "subtotal":
			item.Description = "Subtotal"
		default:
			return crm.CRMError("requisition item kind is invalid")
		}
	}

	if !hasRequisitionItem(r.Items) {
		return crm.CRMError("at least one requisition item is required")
	}

	if !r.Status.IsValid() {
		return crm.ErrInvalidRequisitionStatus
	}

	r.projectID = uuid.Nil
	if strings.TrimSpace(r.ProjectID) != "" {
		projectID, err := uuid.Parse(strings.TrimSpace(r.ProjectID))
		if err != nil {
			return crm.CRMError("project id must be a valid UUID")
		}

		r.projectID = projectID
	}

	if err := r.parseDates(); err != nil {
		return err
	}

	return nil
}

func hasRequisitionItem(items []crm.RequisitionItem) bool {
	for _, item := range items {
		if item.Kind == "item" {
			return true
		}
	}

	return false
}

func (h *requisitionHandler) listAll(
	ctx context.Context,
	span trace.Span,
	logger *zap.Logger,
	w http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	p := crm.PaginatorFromRequest(r)

	projectID := uuid.Nil

	if value := strings.TrimSpace(r.URL.Query().Get("project_id")); value != "" {
		parsed, err := uuid.Parse(value)
		if err != nil {
			return newAPIStatus(http.StatusBadRequest, "project id must be a valid UUID"), StatusFailed
		}

		projectID = parsed
	}

	status := crm.RequisitionStatus("")

	if value := strings.TrimSpace(r.URL.Query().Get("status")); value != "" {
		parsed, err := crm.ParseRequisitionStatus(value)
		if err != nil {
			return newAPIStatus(http.StatusBadRequest, err.Error()), StatusFailed
		}

		status = parsed
	}

	items, total, err := h.repo.ListAll(
		ctx,
		&crm.FindRequisitionOptions{
			ProjectID: projectID,
			Status:    status,
			Paginator: p,
		},
	)
	if err != nil {
		return newAPIStatus(http.StatusInternalServerError, "could not fetch requisitions"), StatusFailed
	}

	return requisitionListResponse{
		Requisitions: items,
		Meta:         pagingMeta(p, total),
		APIStatus:    newAPIStatus(http.StatusOK, "requisitions fetched"),
	}, StatusSuccess
}

func (h *requisitionHandler) create(
	ctx context.Context,
	span trace.Span,
	logger *zap.Logger,
	w http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	req := new(requisitionRequest)
	if err := render.Bind(r, req); err != nil {
		logger.Error("invalid request body", zap.Error(err))
		return newAPIStatus(http.StatusBadRequest, "invalid request body"), StatusFailed
	}

	if err := req.Validate(); err != nil {
		logger.Error("invalid request body", zap.Error(err))
		return newAPIStatus(http.StatusBadRequest, err.Error()), StatusFailed
	}

	requester := getUserFromContext(ctx)
	item := &crm.Requisition{
		ProjectID:    req.projectID,
		Number:       req.Number,
		Title:        req.Title,
		Description:  req.Description,
		Status:       req.Status,
		RequestedBy:  requester.ID.String(),
		ApprovedBy:   req.ApprovedBy,
		Department:   req.Department,
		RequiredDate: req.requiredDate,
		SubmittedAt:  req.submittedAt,
		ApprovedAt:   req.approvedAt,
		Notes:        req.Notes,
		Items:        req.Items,
	}

	created, err := h.repo.Create(ctx, item)
	if err != nil {
		logger.Error("could not create requisition", zap.Error(err))
		return newAPIStatus(http.StatusInternalServerError, "could not create requisition"), StatusFailed
	}

	return requisitionResponse{
		Requisition: created,
		APIStatus:   newAPIStatus(http.StatusCreated, "requisition created"),
	}, StatusSuccess
}

func (h *requisitionHandler) list(
	ctx context.Context,
	span trace.Span,
	logger *zap.Logger,
	w http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	id, err := parseResourceID(r)
	if err != nil {
		return newAPIStatus(http.StatusBadRequest, "invalid requisition id"), StatusFailed
	}

	item, err := h.repo.List(ctx, &crm.FindRequisitionOptions{ID: id})
	if err != nil {
		return newAPIStatus(http.StatusNotFound, "requisition not found"), StatusFailed
	}

	return requisitionResponse{
		Requisition: item,
		APIStatus:   newAPIStatus(http.StatusOK, "requisition fetched"),
	}, StatusSuccess
}

func (h *requisitionHandler) update(
	ctx context.Context,
	span trace.Span,
	logger *zap.Logger,
	w http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	id, err := parseResourceID(r)
	if err != nil {
		return newAPIStatus(http.StatusBadRequest, "invalid requisition id"), StatusFailed
	}

	req := new(requisitionRequest)
	if err := render.Bind(r, req); err != nil {
		return newAPIStatus(http.StatusBadRequest, "invalid request body"), StatusFailed
	}

	if err := req.Validate(); err != nil {
		return newAPIStatus(http.StatusBadRequest, err.Error()), StatusFailed
	}

	if !doesUserExistInContext(ctx) {
		return newAPIStatus(http.StatusUnauthorized, "authentication required"), StatusFailed
	}

	existing, err := h.repo.List(ctx, &crm.FindRequisitionOptions{ID: id})
	if err != nil {
		return newAPIStatus(http.StatusNotFound, "requisition not found"), StatusFailed
	}

	item := &crm.Requisition{
		ID:           id,
		ProjectID:    req.projectID,
		Number:       existing.Number,
		Title:        req.Title,
		Description:  req.Description,
		Status:       req.Status,
		RequestedBy:  existing.RequestedBy,
		ApprovedBy:   req.ApprovedBy,
		Department:   req.Department,
		RequiredDate: req.requiredDate,
		SubmittedAt:  req.submittedAt,
		ApprovedAt:   req.approvedAt,
		Notes:        req.Notes,
		Items:        req.Items,
	}

	updated, err := h.repo.Update(ctx, item)
	if err != nil {
		return newAPIStatus(http.StatusInternalServerError, "could not update requisition"), StatusFailed
	}

	return requisitionResponse{
		Requisition: updated,
		APIStatus:   newAPIStatus(http.StatusOK, "requisition updated"),
	}, StatusSuccess
}

func (h *requisitionHandler) delete(
	ctx context.Context,
	span trace.Span,
	logger *zap.Logger,
	w http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	id, err := parseResourceID(r)
	if err != nil {
		return newAPIStatus(http.StatusBadRequest, "invalid requisition id"), StatusFailed
	}

	if err := h.repo.Delete(ctx, id); err != nil {
		return newAPIStatus(http.StatusInternalServerError, "could not delete requisition"), StatusFailed
	}

	return deletedAPIResponse{APIStatus: newAPIStatus(http.StatusOK, "requisition deleted")}, StatusSuccess
}

func (r *requisitionRequest) parseDates() error {
	parseDate := func(value string) (*time.Time, error) {
		if strings.TrimSpace(value) == "" {
			return nil, nil
		}

		parsed, err := parseWorkActivityDate(value)
		if err != nil {
			return nil, crm.CRMError("requisition dates must use YYYY-MM-DD or RFC3339 format")
		}

		return &parsed, nil
	}

	var err error
	if r.requiredDate, err = parseDate(r.RequiredDate); err != nil {
		return err
	}

	if r.submittedAt, err = parseDate(r.SubmittedAt); err != nil {
		return err
	}

	if r.approvedAt, err = parseDate(r.ApprovedAt); err != nil {
		return err
	}

	return nil
}
