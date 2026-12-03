package postgres

import (
	"context"
	"database/sql"
	"errors"

	"github.com/google/uuid"
	"github.com/kraftedhq/build-crm/crm"
	"github.com/uptrace/bun"
)

type subcontractRepo struct {
	inner *bun.DB
}

func NewSubcontractRepository(db *bun.DB) crm.SubcontractRepository {
	return &subcontractRepo{
		inner: db,
	}
}

func (r *subcontractRepo) Create(ctx context.Context, item *crm.Subcontract) (*crm.Subcontract, error) {
	ctx, cancel := withContext(ctx)
	defer cancel()

	if _, err := r.inner.NewInsert().Model(item).Returning("*").Exec(ctx); err != nil {
		if crm.IsDuplicateUniqueError(err) {
			return nil, crm.ErrSubcontractExists
		}

		return nil, err
	}

	return item, nil
}

func (r *subcontractRepo) List(ctx context.Context, opts *crm.FindSubcontractOptions) (*crm.Subcontract, error) {
	ctx, cancel := withContext(ctx)
	defer cancel()

	item := new(crm.Subcontract)

	q := r.inner.NewSelect().Model(item)
	if opts.ID != uuid.Nil {
		q = q.Where("id = ?", opts.ID)
	}

	if opts.TenantID != "" {
		q = q.Where("tenant_id = ?", opts.TenantID)
	}

	if opts.ProjectID != uuid.Nil {
		q = q.Where("project_id = ?", opts.ProjectID)
	}

	if opts.SupplierID != uuid.Nil {
		q = q.Where("supplier_id = ?", opts.SupplierID)
	}

	if opts.Status != "" {
		q = q.Where("status = ?", opts.Status)
	}

	if err := q.Scan(ctx); err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, crm.ErrSubcontractNotFound
		}

		return nil, err
	}

	return item, nil
}

func (r *subcontractRepo) ListAll(
	ctx context.Context,
	opts *crm.FindSubcontractOptions,
) ([]*crm.Subcontract, int64, error) {
	ctx, cancel := withContext(ctx)
	defer cancel()

	var items []*crm.Subcontract

	countQ := r.inner.NewSelect().Model((*crm.Subcontract)(nil)).Where("deleted_at IS NULL")
	q := r.inner.NewSelect().Model(&items)

	if opts.TenantID != "" {
		countQ = countQ.Where("tenant_id = ?", opts.TenantID)
		q = q.Where("tenant_id = ?", opts.TenantID)
	}

	if opts.ProjectID != uuid.Nil {
		countQ = countQ.Where("project_id = ?", opts.ProjectID)
		q = q.Where("project_id = ?", opts.ProjectID)
	}

	if opts.SupplierID != uuid.Nil {
		countQ = countQ.Where("supplier_id = ?", opts.SupplierID)
		q = q.Where("supplier_id = ?", opts.SupplierID)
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

	if err := q.Scan(ctx); err != nil {
		return nil, 0, err
	}

	return items, int64(total), nil
}

func (r *subcontractRepo) Update(ctx context.Context, item *crm.Subcontract) (*crm.Subcontract, error) {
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

func (r *subcontractRepo) Delete(ctx context.Context, id uuid.UUID) error {
	ctx, cancel := withContext(ctx)
	defer cancel()

	_, err := r.inner.NewDelete().Model((*crm.Subcontract)(nil)).Where("id = ?", id).Exec(ctx)

	return err
}
