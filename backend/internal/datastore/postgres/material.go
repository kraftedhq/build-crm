package postgres

import (
	"context"
	"database/sql"
	"errors"

	"github.com/google/uuid"
	"github.com/kraftedhq/build-crm/crm"
	"github.com/uptrace/bun"
)

type materialRepo struct {
	inner *bun.DB
}

func NewMaterialRepository(db *bun.DB) crm.MaterialRepository {
	return &materialRepo{inner: db}
}

func (r *materialRepo) Create(ctx context.Context, material *crm.Material) (*crm.Material, error) {
	ctx, cancel := withContext(ctx)
	defer cancel()

	_, err := r.inner.NewInsert().Model(material).Returning("*").Exec(ctx)
	if err != nil {
		if crm.IsDuplicateUniqueError(err) {
			return nil, crm.ErrMaterialExists
		}

		return nil, err
	}

	return material, nil
}

func (r *materialRepo) List(
	ctx context.Context,
	opts *crm.FindMaterialOptions,
) (*crm.Material, error) {
	ctx, cancel := withContext(ctx)
	defer cancel()

	material := new(crm.Material)

	query := r.inner.NewSelect().Model(material)
	if opts.ID != uuid.Nil {
		query = query.Where("id = ?", opts.ID)
	}

	if opts.Name != "" {
		query = query.Where("name = ?", opts.Name)
	}

	if err := query.Scan(ctx); err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, crm.ErrMaterialNotFound
		}

		return nil, err
	}

	return material, nil
}

func (r *materialRepo) ListAll(
	ctx context.Context,
	opts *crm.FindMaterialOptions,
) ([]*crm.Material, int64, error) {
	ctx, cancel := withContext(ctx)
	defer cancel()

	var materials []*crm.Material

	countQuery := r.inner.NewSelect().Model((*crm.Material)(nil)).Where("deleted_at IS NULL")
	query := r.inner.NewSelect().Model(&materials)

	if opts.ID != uuid.Nil {
		countQuery = countQuery.Where("id = ?", opts.ID)
		query = query.Where("id = ?", opts.ID)
	}

	if opts.Name != "" {
		countQuery = countQuery.Where("name = ?", opts.Name)
		query = query.Where("name = ?", opts.Name)
	}

	if opts.Search != "" {
		search := "%" + opts.Search + "%"
		countQuery = countQuery.Where("name ILIKE ?", search)
		query = query.Where("name ILIKE ?", search)
	}

	query = query.Order("created_at DESC")

	total, err := countQuery.Count(ctx)
	if err != nil {
		return nil, 0, err
	}

	if opts.Paginator.PerPage > 0 {
		query = query.Limit(int(opts.Paginator.PerPage)).Offset(int(opts.Paginator.Offset()))
	}

	if err := query.Scan(ctx); err != nil {
		return nil, 0, err
	}

	return materials, int64(total), nil
}

func (r *materialRepo) Update(ctx context.Context, material *crm.Material) (*crm.Material, error) {
	ctx, cancel := withContext(ctx)
	defer cancel()

	_, err := r.inner.NewUpdate().
		Model(material).
		Where("id = ?", material.ID).
		OmitZero().
		Returning("*").
		Exec(ctx)
	if err != nil {
		return nil, err
	}

	return material, nil
}

func (r *materialRepo) Delete(ctx context.Context, id uuid.UUID) error {
	ctx, cancel := withContext(ctx)
	defer cancel()

	_, err := r.inner.NewDelete().Model((*crm.Material)(nil)).Where("id = ?", id).Exec(ctx)

	return err
}
