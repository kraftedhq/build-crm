package postgres

import (
	"context"
	"database/sql"
	"errors"

	"github.com/google/uuid"
	"github.com/kraftedhq/build-crm/crm"
	"github.com/uptrace/bun"
)

type projectRepo struct {
	inner        *bun.DB
	codeSequence crm.CodeSequenceRepository
}

func NewProjectRepository(db *bun.DB) crm.ProjectRepository {
	return &projectRepo{inner: db, codeSequence: NewCodeSequenceRepository(db)}
}

func (r *projectRepo) Create(ctx context.Context, item *crm.Project) (*crm.Project, error) {
	ctx, cancel := withContext(ctx)
	defer cancel()

	if item.Number == "" {
		number, err := r.codeSequence.NextProjectCode(ctx)
		if err != nil {
			return nil, err
		}

		item.Number = number
	}

	if _, err := r.inner.NewInsert().Model(item).Returning("*").Exec(ctx); err != nil {
		if crm.IsDuplicateUniqueError(err) {
			return nil, crm.ErrProjectExists
		}

		return nil, err
	}

	return item, nil
}

func (r *projectRepo) List(ctx context.Context, opts *crm.FindProjectOptions) (*crm.Project, error) {
	ctx, cancel := withContext(ctx)
	defer cancel()

	item := new(crm.Project)

	q := r.inner.NewSelect().Model(item).Relation("Customer")
	if opts.ID != uuid.Nil {
		q = q.Where("project.id = ?", opts.ID)
	}

	if opts.CustomerID != uuid.Nil {
		q = q.Where("project.customer_id = ?", opts.CustomerID)
	}

	if opts.Status != "" {
		q = q.Where("project.status = ?", opts.Status)
	}

	if err := q.Scan(ctx); err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, crm.ErrProjectNotFound
		}

		return nil, err
	}

	return item, nil
}

func (r *projectRepo) ListAll(ctx context.Context, opts *crm.FindProjectOptions) ([]*crm.Project, int64, error) {
	ctx, cancel := withContext(ctx)
	defer cancel()

	var items []*crm.Project

	countQ := r.inner.NewSelect().Model((*crm.Project)(nil)).Where("deleted_at IS NULL")
	q := r.inner.NewSelect().Model(&items).Relation("Customer")

	if opts.CustomerID != uuid.Nil {
		countQ = countQ.Where("customer_id = ?", opts.CustomerID)
		q = q.Where("project.customer_id = ?", opts.CustomerID)
	}

	if opts.Status != "" {
		countQ = countQ.Where("status = ?", opts.Status)
		q = q.Where("project.status = ?", opts.Status)
	}

	total, err := countQ.Count(ctx)
	if err != nil {
		return nil, 0, err
	}

	if opts.Paginator.PerPage > 0 {
		q = q.Limit(int(opts.Paginator.PerPage)).Offset(int(opts.Paginator.Offset()))
	}

	if err := q.Order("created_at DESC").Scan(ctx); err != nil {
		return nil, 0, err
	}

	return items, int64(total), nil
}

func (r *projectRepo) Update(ctx context.Context, item *crm.Project) (*crm.Project, error) {
	ctx, cancel := withContext(ctx)
	defer cancel()

	if _, err := r.inner.NewUpdate().
		Model(item).
		Where("project.id = ?", item.ID).
		OmitZero().
		Returning("*").
		Exec(ctx); err != nil {
		return nil, err
	}

	return item, nil
}

func (r *projectRepo) Delete(ctx context.Context, id uuid.UUID) error {
	ctx, cancel := withContext(ctx)
	defer cancel()

	_, err := r.inner.NewDelete().Model((*crm.Project)(nil)).Where("project.id = ?", id).Exec(ctx)

	return err
}
