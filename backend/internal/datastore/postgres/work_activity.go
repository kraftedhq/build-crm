package postgres

import (
	"context"
	"database/sql"
	"errors"

	"github.com/google/uuid"
	"github.com/kraftedhq/build-crm/crm"
	"github.com/uptrace/bun"
)

type workActivityRepo struct {
	inner        *bun.DB
	codeSequence crm.CodeSequenceRepository
}

func NewWorkActivityRepository(db *bun.DB) crm.WorkActivityRepository {
	return &workActivityRepo{inner: db, codeSequence: NewCodeSequenceRepository(db)}
}

func (r *workActivityRepo) Create(
	ctx context.Context,
	activity *crm.WorkActivity,
) (*crm.WorkActivity, error) {
	ctx, cancel := withContext(ctx)
	defer cancel()

	number, err := r.codeSequence.NextWorkActivityCode(ctx)
	if err != nil {
		return nil, err
	}

	activity.Number = number

	_, err = r.inner.NewInsert().Model(activity).Returning("*").Exec(ctx)
	if err != nil {
		if crm.IsDuplicateUniqueError(err) {
			return nil, crm.ErrWorkActivityExists
		}

		return nil, err
	}

	return activity, nil
}

func (r *workActivityRepo) List(ctx context.Context, id uuid.UUID) (*crm.WorkActivity, error) {
	ctx, cancel := withContext(ctx)
	defer cancel()

	activity := new(crm.WorkActivity)
	if err := r.inner.NewSelect().Model(activity).Where("id = ?", id).Scan(ctx); err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, crm.ErrWorkActivityNotFound
		}

		return nil, err
	}

	return activity, nil
}

func (r *workActivityRepo) ListAll(ctx context.Context) ([]*crm.WorkActivity, int64, error) {
	ctx, cancel := withContext(ctx)
	defer cancel()

	var activities []*crm.WorkActivity

	total, err := r.inner.NewSelect().
		Model((*crm.WorkActivity)(nil)).
		Where("deleted_at IS NULL").
		Count(ctx)
	if err != nil {
		return nil, 0, err
	}

	if err := r.inner.NewSelect().
		Model(&activities).
		ColumnExpr("work_activity.*").
		ColumnExpr("assigned_personnel.name AS assigned_person_name").
		ColumnExpr("project.name AS project_name").
		Join("LEFT JOIN personnel AS assigned_personnel ON assigned_personnel.id::text = assigned_person").
		Join("LEFT JOIN projects AS project ON project.id = project_id").
		Order("position ASC").
		Scan(ctx); err != nil {
		return nil, 0, err
	}

	return activities, int64(total), nil
}

func (r *workActivityRepo) Update(
	ctx context.Context,
	activity *crm.WorkActivity,
) (*crm.WorkActivity, error) {
	ctx, cancel := withContext(ctx)
	defer cancel()

	_, err := r.inner.NewUpdate().
		Model(activity).
		Where("id = ?", activity.ID).
		OmitZero().
		Set("position = ?", activity.Position).
		Returning("*").
		Exec(ctx)
	if err != nil {
		if err == sql.ErrNoRows {
			return nil, crm.ErrWorkActivityNotFound
		}

		return nil, workActivityErrInternal
	}

	return activity, nil
}

func (r *workActivityRepo) Delete(ctx context.Context, id uuid.UUID) error {
	ctx, cancel := withContext(ctx)
	defer cancel()

	_, err := r.inner.NewDelete().Model((*crm.WorkActivity)(nil)).Where("id = ?", id).Exec(ctx)
	if err != nil {
		if err == sql.ErrNoRows {
			return crm.ErrWorkActivityNotFound
		}

		return workActivityErrInternal
	}

	return nil
}

type workActivityColumnRepo struct{ inner *bun.DB }

func NewWorkActivityColumnRepository(db *bun.DB) crm.WorkActivityColumnRepository {
	return &workActivityColumnRepo{inner: db}
}

func (r *workActivityColumnRepo) Create(
	ctx context.Context,
	column *crm.WorkActivityColumn,
) (*crm.WorkActivityColumn, error) {
	ctx, cancel := withContext(ctx)
	defer cancel()

	_, err := r.inner.NewInsert().Model(column).Returning("*").Exec(ctx)
	if err != nil {
		return nil, err
	}

	return column, nil
}

func (r *workActivityColumnRepo) List(
	ctx context.Context,
	id uuid.UUID,
) (*crm.WorkActivityColumn, error) {
	ctx, cancel := withContext(ctx)
	defer cancel()

	column := new(crm.WorkActivityColumn)
	if err := r.inner.NewSelect().Model(column).Where("id = ?", id).Scan(ctx); err != nil {
		return nil, err
	}

	return column, nil
}

func (r *workActivityColumnRepo) ListAll(
	ctx context.Context,
) ([]*crm.WorkActivityColumn, int64, error) {
	ctx, cancel := withContext(ctx)
	defer cancel()

	var columns []*crm.WorkActivityColumn

	total, err := r.inner.NewSelect().
		Model((*crm.WorkActivityColumn)(nil)).
		Where("deleted_at IS NULL").
		Count(ctx)
	if err != nil {
		return nil, 0, err
	}

	if err := r.inner.NewSelect().Model(&columns).Order("position ASC").Scan(ctx); err != nil {
		return nil, 0, err
	}

	return columns, int64(total), nil
}

func (r *workActivityColumnRepo) Update(
	ctx context.Context,
	column *crm.WorkActivityColumn,
) (*crm.WorkActivityColumn, error) {
	ctx, cancel := withContext(ctx)
	defer cancel()

	_, err := r.inner.NewUpdate().
		Model(column).
		Where("id = ?", column.ID).
		OmitZero().
		Returning("*").
		Exec(ctx)
	if err != nil {
		return nil, err
	}

	return column, nil
}

func (r *workActivityColumnRepo) Delete(ctx context.Context, id uuid.UUID) error {
	ctx, cancel := withContext(ctx)
	defer cancel()

	_, err := r.inner.NewDelete().Model((*crm.WorkActivityColumn)(nil)).Where("id = ?", id).Exec(ctx)

	return err
}

const (
	ErrNotFound                  = crm.CRMError("not found")
	workActivityErrAlreadyExists = crm.CRMError("already exists")
	workActivityErrInvalidInput  = crm.CRMError("invalid input")
	ErrUnauthorized              = crm.CRMError("unauthorized")
	ErrForbidden                 = crm.CRMError("forbidden")
	workActivityErrInternal      = crm.CRMError("internal server error")
)
