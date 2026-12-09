package postgres

import (
	"context"
	"database/sql"
	"errors"

	"github.com/google/uuid"
	"github.com/kraftedhq/build-crm/crm"
	"github.com/uptrace/bun"
)

type bidRepo struct{ inner *bun.DB }

func NewBidRepository(db *bun.DB) crm.BidRepository { return &bidRepo{inner: db} }

func (r *bidRepo) Create(ctx context.Context, item *crm.Bid) (*crm.Bid, error) {
	ctx, cancel := withContext(ctx)
	defer cancel()

	if _, err := r.inner.NewInsert().Model(item).Returning("*").Exec(ctx); err != nil {
		if crm.IsDuplicateUniqueError(err) {
			return nil, crm.ErrBidExists
		}

		return nil, err
	}

	return item, nil
}

func (r *bidRepo) List(ctx context.Context, opts *crm.FindBidOptions) (*crm.Bid, error) {
	ctx, cancel := withContext(ctx)
	defer cancel()

	item := new(crm.Bid)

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
			return nil, crm.ErrBidNotFound
		}

		return nil, err
	}

	return item, nil
}

func (r *bidRepo) ListAll(ctx context.Context, opts *crm.FindBidOptions) ([]*crm.Bid, int64, error) {
	ctx, cancel := withContext(ctx)
	defer cancel()

	var items []*crm.Bid

	countQ := r.inner.NewSelect().Model((*crm.Bid)(nil)).Where("deleted_at IS NULL")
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

func (r *bidRepo) Update(ctx context.Context, item *crm.Bid) (*crm.Bid, error) {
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

func (r *bidRepo) Delete(ctx context.Context, id uuid.UUID) error {
	ctx, cancel := withContext(ctx)
	defer cancel()

	_, err := r.inner.NewDelete().Model((*crm.Bid)(nil)).Where("id = ?", id).Exec(ctx)

	return err
}
