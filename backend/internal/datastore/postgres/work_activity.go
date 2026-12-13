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

	if err := r.inferCustomerFromProject(ctx, activity); err != nil {
		return nil, err
	}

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

func (r *workActivityRepo) inferCustomerFromProject(ctx context.Context, activity *crm.WorkActivity) error {
	activity.CustomerID = uuid.Nil
	if activity.ProjectID == nil {
		return nil
	}

	project := new(crm.Project)
	if err := r.inner.NewSelect().
		Model(project).
		Column("customer_id").
		Where("id = ?", *activity.ProjectID).
		Scan(ctx); err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return crm.ErrProjectNotFound
		}

		return err
	}

	if project.CustomerID != nil {
		activity.CustomerID = *project.CustomerID
	}

	return nil
}

func (r *workActivityRepo) List(ctx context.Context, id uuid.UUID) (*crm.WorkActivity, error) {
	ctx, cancel := withContext(ctx)
	defer cancel()

	activity := new(crm.WorkActivity)
	if err := r.inner.NewSelect().
		Model(activity).
		ColumnExpr("work_activity.*").
		ColumnExpr("project.name AS project_name").
		ColumnExpr("TRIM(CONCAT(customer.first_name, ' ', customer.other_name)) AS customer_name").
		ColumnExpr("assigned_personnel.name AS assigned_person_name").
		ColumnExpr("charge_personnel.name AS in_charge_name").
		Join("LEFT JOIN projects AS project ON project.id = work_activity.project_id").
		Join("LEFT JOIN customers AS customer ON customer.id = COALESCE(work_activity.customer_id, project.customer_id)").
		Join("LEFT JOIN personnel AS assigned_personnel ON assigned_personnel.id::text = work_activity.assigned_person").
		Join("LEFT JOIN personnel AS charge_personnel ON charge_personnel.id::text = work_activity.in_charge").
		Where("work_activity.id = ?", id).
		Scan(ctx); err != nil {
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
		ColumnExpr("charge_personnel.name AS in_charge_name").
		ColumnExpr("project.name AS project_name").
		ColumnExpr("TRIM(CONCAT(customer.first_name, ' ', customer.other_name)) AS customer_name").
		Join("LEFT JOIN personnel AS assigned_personnel ON assigned_personnel.id::text = assigned_person").
		Join("LEFT JOIN personnel AS charge_personnel ON charge_personnel.id::text = work_activity.in_charge").
		Join("LEFT JOIN projects AS project ON project.id = project_id").
		Join("LEFT JOIN customers AS customer ON customer.id = work_activity.customer_id").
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

	if err := r.inferCustomerFromProject(ctx, activity); err != nil {
		return nil, err
	}

	update := r.inner.NewUpdate().
		Model(activity).
		Where("id = ?", activity.ID).
		Set("title = ?", activity.Title).
		Set("stage = ?", activity.Stage).
		Set("position = ?", activity.Position).
		Set("project_id = ?", activity.ProjectID).
		Set("address = ?", activity.Address).
		Set("description = ?", activity.Description).
		Set("assigned_person = ?", activity.AssignedPerson).
		Set("estimate = ?", activity.Estimate).
		Set("notes = ?", activity.Notes).
		Set("people_involved = ?", activity.PeopleInvolved).
		Set("tools_needed = ?", activity.ToolsNeeded).
		Set("in_charge = ?", activity.InCharge).
		Set("start_date = ?", activity.StartDate).
		Set("estimated_completion = ?", activity.EstimatedCompletion)

	if activity.CustomerID != uuid.Nil {
		update = update.Set("customer_id = ?", activity.CustomerID)
	} else {
		update = update.Set("customer_id = NULL")
	}

	_, err := update.Returning("*").Exec(ctx)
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
