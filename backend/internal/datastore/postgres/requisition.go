package postgres

import (
	"context"
	"database/sql"
	"errors"

	"github.com/google/uuid"
	"github.com/kraftedhq/build-crm/crm"
	"github.com/uptrace/bun"
)

type requisitionRepo struct {
	inner        *bun.DB
	codeSequence crm.CodeSequenceRepository
}

func NewRequisitionRepository(db *bun.DB) crm.RequisitionRepository {
	return &requisitionRepo{
		inner:        db,
		codeSequence: NewCodeSequenceRepository(db),
	}
}

func (r *requisitionRepo) Create(ctx context.Context, item *crm.Requisition) (*crm.Requisition, error) {
	ctx, cancel := withContext(ctx)
	defer cancel()

	if item.Number == "" {
		number, err := r.codeSequence.NextRequisitionCode(ctx)
		if err != nil {
			return nil, err
		}

		item.Number = number
	}

	if _, err := r.inner.NewInsert().Model(item).Returning("*").Exec(ctx); err != nil {
		if crm.IsDuplicateUniqueError(err) {
			return nil, crm.ErrRequisitionExists
		}

		return nil, err
	}

	return item, nil
}

func (r *requisitionRepo) List(ctx context.Context, opts *crm.FindRequisitionOptions) (*crm.Requisition, error) {
	ctx, cancel := withContext(ctx)
	defer cancel()

	item := new(crm.Requisition)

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

	if opts.Status != "" {
		q = q.Where("status = ?", opts.Status)
	}

	if err := q.Scan(ctx); err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, crm.ErrRequisitionNotFound
		}

		return nil, err
	}

	return item, nil
}

func (r *requisitionRepo) ListAll(
	ctx context.Context,
	opts *crm.FindRequisitionOptions,
) ([]*crm.Requisition, int64, error) {
	ctx, cancel := withContext(ctx)
	defer cancel()

	var items []*crm.Requisition

	countQ := r.inner.NewSelect().Model((*crm.Requisition)(nil)).Where("deleted_at IS NULL")
	q := r.inner.NewSelect().Model(&items)

	if opts.TenantID != "" {
		countQ = countQ.Where("tenant_id = ?", opts.TenantID)
		q = q.Where("tenant_id = ?", opts.TenantID)
	}

	if opts.ProjectID != uuid.Nil {
		countQ = countQ.Where("project_id = ?", opts.ProjectID)
		q = q.Where("project_id = ?", opts.ProjectID)
	}

	if opts.Status != "" {
		countQ = countQ.Where("status = ?", opts.Status)
		q = q.Where("status = ?", opts.Status)
	}

	q = q.Order("created_at DESC")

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

func (r *requisitionRepo) Update(ctx context.Context, item *crm.Requisition) (*crm.Requisition, error) {
	ctx, cancel := withContext(ctx)
	defer cancel()

	if _, err := r.inner.NewUpdate().
		Model(item).
		Column("tenant_id", "project_id", "number", "title", "description", "status", "requested_by", "approved_by", "department", "required_date", "submitted_at", "approved_at", "notes").
		Where("id = ?", item.ID).
		Returning("*").
		Exec(ctx); err != nil {
		return nil, err
	}

	return item, nil
}

func (r *requisitionRepo) Delete(ctx context.Context, id uuid.UUID) error {
	ctx, cancel := withContext(ctx)
	defer cancel()

	_, err := r.inner.NewDelete().Model((*crm.Requisition)(nil)).Where("id = ?", id).Exec(ctx)

	return err
}
