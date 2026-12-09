package postgres

import (
	"context"
	"database/sql"
	"errors"
	"strings"

	"github.com/google/uuid"
	"github.com/kraftedhq/build-crm/crm"
	"github.com/uptrace/bun"
)

type personnelRepo struct{ inner *bun.DB }

func NewPersonnelRepository(db *bun.DB) crm.PersonnelRepository {
	return &personnelRepo{inner: db}
}

func (r *personnelRepo) Create(
	ctx context.Context,
	personnel *crm.Personnel,
) (*crm.Personnel, error) {
	ctx, cancel := withContext(ctx)
	defer cancel()

	_, err := r.inner.NewInsert().Model(personnel).Returning("*").Exec(ctx)
	if err != nil {
		if crm.IsDuplicateUniqueError(err) {
			return nil, crm.ErrPersonnelExists
		}

		return nil, err
	}

	return personnel, nil
}

func (r *personnelRepo) List(
	ctx context.Context,
	opts *crm.FindPersonnelOptions,
) (*crm.Personnel, error) {
	ctx, cancel := withContext(ctx)
	defer cancel()

	personnel := new(crm.Personnel)

	query := r.inner.NewSelect().Model(personnel)
	if opts.ID != uuid.Nil {
		query = query.Where("id = ?", opts.ID)
	}

	if opts.Email != "" {
		query = query.Where("email = ?", opts.Email)
	}

	if opts.Status != "" {
		query = query.Where("status = ?", opts.Status)
	}

	if err := query.Scan(ctx); err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, crm.ErrPersonnelNotFound
		}

		return nil, err
	}

	return personnel, nil
}

func (r *personnelRepo) ListAll(
	ctx context.Context,
	opts *crm.FindPersonnelOptions,
) ([]*crm.Personnel, int64, error) {
	ctx, cancel := withContext(ctx)
	defer cancel()

	var personnel []*crm.Personnel

	countQuery := r.inner.NewSelect().Model((*crm.Personnel)(nil)).Where("deleted_at IS NULL")
	query := r.inner.NewSelect().Model(&personnel)

	if opts.ID != uuid.Nil {
		countQuery = countQuery.Where("id = ?", opts.ID)
		query = query.Where("id = ?", opts.ID)
	}

	if opts.Email != "" {
		countQuery = countQuery.Where("email = ?", opts.Email)
		query = query.Where("email = ?", opts.Email)
	}

	if opts.Status != "" {
		countQuery = countQuery.Where("status = ?", opts.Status)
		query = query.Where("status = ?", opts.Status)
	}

	if search := strings.TrimSpace(opts.Name); search != "" {
		pattern := "%" + search + "%"
		countQuery = countQuery.Where("(name ILIKE ? OR email ILIKE ?)", pattern, pattern)
		query = query.Where("(name ILIKE ? OR email ILIKE ?)", pattern, pattern)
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

	return personnel, int64(total), nil
}

func (r *personnelRepo) Update(
	ctx context.Context,
	personnel *crm.Personnel,
) (*crm.Personnel, error) {
	ctx, cancel := withContext(ctx)
	defer cancel()

	_, err := r.inner.NewUpdate().
		Model(personnel).
		Where("id = ?", personnel.ID).
		OmitZero().
		Returning("*").
		Exec(ctx)
	if err != nil {
		return nil, err
	}

	return personnel, nil
}

func (r *personnelRepo) Delete(ctx context.Context, id uuid.UUID) error {
	ctx, cancel := withContext(ctx)
	defer cancel()

	_, err := r.inner.NewDelete().Model((*crm.Personnel)(nil)).Where("id = ?", id).Exec(ctx)

	return err
}
