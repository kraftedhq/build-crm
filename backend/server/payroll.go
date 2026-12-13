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

type payrollHandler struct{ repo crm.PayrollRepository }

type payrollRequest struct {
	GenericRequest
	PersonnelID  uuid.UUID         `json:"personnel_id"`
	PeriodStart  time.Time         `json:"period_start"`
	PeriodEnd    time.Time         `json:"period_end"`
	Status       crm.PayrollStatus `json:"status"`
	CurrencyCode string            `json:"currency_code"`
	BasicSalary  float64           `json:"basic_salary"`
	Allowances   float64           `json:"allowances"`
	Deductions   float64           `json:"deductions"`
	PaidAt       *time.Time        `json:"paid_at"`
	Notes        string            `json:"notes"`
	CreatedBy    string            `json:"created_by"`
}

func (r *payrollRequest) Validate() error {
	r.CurrencyCode = sanitizeText(r.CurrencyCode)
	r.Notes = sanitizeText(r.Notes)
	r.CreatedBy = sanitizeText(r.CreatedBy)

	if r.PersonnelID == uuid.Nil {
		return errors.New("personnel id is required")
	}

	if r.PeriodStart.IsZero() || r.PeriodEnd.IsZero() {
		return errors.New("payroll period is required")
	}

	if r.PeriodEnd.Before(r.PeriodStart) {
		return errors.New("payroll period end cannot be before period start")
	}

	if r.BasicSalary < 0 || r.Allowances < 0 || r.Deductions < 0 {
		return errors.New("payroll amounts cannot be negative")
	}

	if r.BasicSalary+r.Allowances-r.Deductions < 0 {
		return errors.New("deductions cannot exceed gross pay")
	}

	if r.Status == "" {
		r.Status = crm.PayrollStatusDRAFT
	}

	if !r.Status.IsValid() {
		return crm.ErrInvalidPayrollStatus
	}

	if r.CurrencyCode == "" {
		r.CurrencyCode = "USD"
	}

	return nil
}

func (h *payrollHandler) listAll(
	ctx context.Context,
	span trace.Span,
	logger *zap.Logger,
	w http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	p := crm.PaginatorFromRequest(r)
	personnelID, _ := uuid.Parse(r.URL.Query().Get("personnel_id"))

	items, total, err := h.repo.ListAll(ctx, &crm.FindPayrollOptions{
		PersonnelID: personnelID,
		Paginator:   p,
	})
	if err != nil {
		return newAPIStatus(http.StatusInternalServerError, "could not fetch payroll records"), StatusFailed
	}

	return payrollListResponse{
		Payroll:   items,
		Meta:      pagingMeta(p, total),
		APIStatus: newAPIStatus(http.StatusOK, "payroll records fetched"),
	}, StatusSuccess
}

func (h *payrollHandler) create(
	ctx context.Context,
	span trace.Span,
	logger *zap.Logger,
	w http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	req := new(payrollRequest)
	if err := render.Bind(r, req); err != nil {
		return newAPIStatus(http.StatusBadRequest, "invalid request body"), StatusFailed
	}

	if err := req.Validate(); err != nil {
		return newAPIStatus(http.StatusBadRequest, err.Error()), StatusFailed
	}

	user := getUserFromContext(ctx)

	item := crm.Payroll{
		PersonnelID:  req.PersonnelID,
		PeriodStart:  req.PeriodStart,
		PeriodEnd:    req.PeriodEnd,
		Status:       req.Status,
		CurrencyCode: req.CurrencyCode,
		BasicSalary:  req.BasicSalary,
		Allowances:   req.Allowances,
		Deductions:   req.Deductions,
		NetPay:       req.BasicSalary + req.Allowances - req.Deductions,
		PaidAt:       req.PaidAt,
		Notes:        req.Notes,
		CreatedBy:    user.ID.String(),
	}

	created, err := h.repo.Create(ctx, &item)
	if err != nil {
		if errors.Is(err, crm.ErrPayrollExists) {
			return newAPIStatus(http.StatusConflict, err.Error()), StatusFailed
		}

		return newAPIStatus(http.StatusInternalServerError, "could not create payroll record"), StatusFailed
	}

	return payrollResponse{
		Payroll:   created,
		APIStatus: newAPIStatus(http.StatusCreated, "payroll record created"),
	}, StatusSuccess
}

func (h *payrollHandler) list(
	ctx context.Context,
	span trace.Span,
	logger *zap.Logger,
	w http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	id, err := parseResourceID(r)
	if err != nil {
		return newAPIStatus(http.StatusBadRequest, "invalid payroll id"), StatusFailed
	}

	item, err := h.repo.List(ctx, &crm.FindPayrollOptions{ID: id})
	if err != nil {
		if errors.Is(err, crm.ErrPayrollNotFound) {
			return newAPIStatus(http.StatusNotFound, err.Error()), StatusFailed
		}

		return newAPIStatus(http.StatusInternalServerError, "could not fetch payroll record"), StatusFailed
	}

	return payrollResponse{
		Payroll:   item,
		APIStatus: newAPIStatus(http.StatusOK, "payroll record fetched"),
	}, StatusSuccess
}

func (h *payrollHandler) update(
	ctx context.Context,
	span trace.Span,
	logger *zap.Logger,
	w http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	id, err := parseResourceID(r)
	if err != nil {
		return newAPIStatus(http.StatusBadRequest, "invalid payroll id"), StatusFailed
	}

	req := new(payrollRequest)
	if err := render.Bind(r, req); err != nil {
		return newAPIStatus(http.StatusBadRequest, "invalid request body"), StatusFailed
	}

	if err := req.Validate(); err != nil {
		return newAPIStatus(http.StatusBadRequest, err.Error()), StatusFailed
	}

	item := payrollFromRequest(req)
	item.ID = id

	updated, err := h.repo.Update(ctx, item)
	if err != nil {
		return newAPIStatus(http.StatusInternalServerError, "could not update payroll record"), StatusFailed
	}

	return payrollResponse{
		Payroll:   updated,
		APIStatus: newAPIStatus(http.StatusOK, "payroll record updated"),
	}, StatusSuccess
}

func (h *payrollHandler) delete(
	ctx context.Context,
	span trace.Span,
	logger *zap.Logger,
	w http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	id, err := parseResourceID(r)
	if err != nil {
		return newAPIStatus(http.StatusBadRequest, "invalid payroll id"), StatusFailed
	}

	if err := h.repo.Delete(ctx, id); err != nil {
		return newAPIStatus(http.StatusInternalServerError, "could not delete payroll record"), StatusFailed
	}

	return deletedAPIResponse{APIStatus: newAPIStatus(http.StatusOK, "payroll record deleted")}, StatusSuccess
}

func payrollFromRequest(req *payrollRequest) *crm.Payroll {
	paidAt := req.PaidAt
	if req.Status == crm.PayrollStatusPAID && paidAt == nil {
		now := time.Now().UTC()
		paidAt = &now
	}

	return &crm.Payroll{
		PersonnelID:  req.PersonnelID,
		PeriodStart:  req.PeriodStart,
		PeriodEnd:    req.PeriodEnd,
		Status:       req.Status,
		CurrencyCode: req.CurrencyCode,
		BasicSalary:  req.BasicSalary,
		Allowances:   req.Allowances,
		Deductions:   req.Deductions,
		NetPay:       req.BasicSalary + req.Allowances - req.Deductions,
		PaidAt:       paidAt,
		Notes:        req.Notes,
		CreatedBy:    req.CreatedBy,
	}
}
