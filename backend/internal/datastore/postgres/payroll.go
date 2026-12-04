package postgres

import (
	"context"
	"database/sql"
	"errors"

	"github.com/google/uuid"
	"github.com/kraftedhq/build-crm/crm"
	"github.com/uptrace/bun"
)

type payrollRepo struct {
	inner *bun.DB
}

func NewPayrollRepository(db *bun.DB) crm.PayrollRepository {
	return &payrollRepo{inner: db}
}

func (r *payrollRepo) Create(ctx context.Context, item *crm.Payroll) (*crm.Payroll, error) {
	ctx, cancel := withContext(ctx)
	defer cancel()

	if _, err := r.inner.NewInsert().Model(item).Returning("*").Exec(ctx); err != nil {
		if crm.IsDuplicateUniqueError(err) {
			return nil, crm.ErrPayrollExists
		}

		return nil, err
	}

	return item, nil
}

func (r *payrollRepo) List(ctx context.Context, opts *crm.FindPayrollOptions) (*crm.Payroll, error) {
	ctx, cancel := withContext(ctx)
	defer cancel()

	item := new(crm.Payroll)
	q := r.inner.NewSelect().Model(item)

	if opts.ID != uuid.Nil {
		q = q.Where("id = ?", opts.ID)
	}

	if opts.TenantID != "" {
		q = q.Where("tenant_id = ?", opts.TenantID)
	}

	if opts.PersonnelID != uuid.Nil {
		q = q.Where("personnel_id = ?", opts.PersonnelID)
	}

	if opts.Status != "" {
		q = q.Where("status = ?", opts.Status)
	}

	if err := q.Scan(ctx); err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, crm.ErrPayrollNotFound
		}

		return nil, err
	}

	return item, nil
}

func (r *payrollRepo) ListAll(ctx context.Context, opts *crm.FindPayrollOptions) ([]*crm.Payroll, int64, error) {
	ctx, cancel := withContext(ctx)
	defer cancel()

	var items []*crm.Payroll

	countQ := r.inner.NewSelect().Model((*crm.Payroll)(nil)).Where("deleted_at IS NULL")
	q := r.inner.NewSelect().Model(&items)

	if opts.TenantID != "" {
		countQ = countQ.Where("tenant_id = ?", opts.TenantID)
		q = q.Where("tenant_id = ?", opts.TenantID)
	}

	if opts.PersonnelID != uuid.Nil {
		countQ = countQ.Where("personnel_id = ?", opts.PersonnelID)
		q = q.Where("personnel_id = ?", opts.PersonnelID)
	}

	if opts.Status != "" {
		countQ = countQ.Where("status = ?", opts.Status)
		q = q.Where("status = ?", opts.Status)
	}

	total, err := countQ.Count(ctx)
	if err != nil {
		return nil, 0, err
	}

	if opts.Paginator.PerPage > 0 {
		q = q.Limit(int(opts.Paginator.PerPage)).Offset(int(opts.Paginator.Offset()))
	}

	q = q.OrderExpr("period_start DESC")

	if err := q.Scan(ctx); err != nil {
		return nil, 0, err
	}

	return items, int64(total), nil
}

func (r *payrollRepo) Update(ctx context.Context, item *crm.Payroll) (*crm.Payroll, error) {
	ctx, cancel := withContext(ctx)
	defer cancel()

	if _, err := r.inner.NewUpdate().
		Model(item).
		Where("id = ?", item.ID).
		OmitZero().
		Returning("*").
		Exec(ctx); err != nil {
		return nil, err
	}

	return item, nil
}

func (r *payrollRepo) Delete(ctx context.Context, id uuid.UUID) error {
	ctx, cancel := withContext(ctx)
	defer cancel()

	_, err := r.inner.NewDelete().Model((*crm.Payroll)(nil)).Where("id = ?", id).Exec(ctx)

	return err
}
