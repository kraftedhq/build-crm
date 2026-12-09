package postgres

import (
	"context"
	"database/sql"
	"errors"
	"strings"
	"time"

	"github.com/google/uuid"
	"github.com/kraftedhq/build-crm/crm"
	"github.com/uptrace/bun"
)

type departmentRepo struct {
	inner *bun.DB
}

func NewDepartmentRepository(db *bun.DB) crm.DepartmentRepository {
	return &departmentRepo{inner: db}
}

func (r *departmentRepo) Create(
	ctx context.Context,
	department *crm.Department,
) (*crm.Department, error) {
	ctx, cancel := withContext(ctx)
	defer cancel()

	_, err := r.inner.NewInsert().Model(department).Returning("*").Exec(ctx)
	if err != nil {
		return nil, err
	}

	return department, nil
}

func (r *departmentRepo) List(
	ctx context.Context,
	opts *crm.FindDepartmentOptions,
) (*crm.Department, error) {
	ctx, cancel := withContext(ctx)
	defer cancel()

	department := new(crm.Department)
	query := r.inner.NewSelect().Model(department).Relation("Head").Relation("Personnel")
	query = filterDepartments(query, opts)

	if err := query.Scan(ctx); err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, crm.ErrDepartmentNotFound
		}

		return nil, err
	}

	if err := r.setPersonnelCounts(ctx, []*crm.Department{department}); err != nil {
		return nil, err
	}

	return department, nil
}

func (r *departmentRepo) ListAll(
	ctx context.Context,
	opts *crm.FindDepartmentOptions,
) ([]*crm.Department, int64, error) {
	ctx, cancel := withContext(ctx)
	defer cancel()

	if opts == nil {
		opts = new(crm.FindDepartmentOptions)
	}

	var departments []*crm.Department

	countQuery := filterDepartments(
		r.inner.NewSelect().Model((*crm.Department)(nil)).Where("deleted_at IS NULL"),
		opts,
	)

	total, err := countQuery.Count(ctx)
	if err != nil {
		return nil, 0, err
	}

	query := filterDepartments(
		r.inner.NewSelect().Model(&departments).Relation("Head"),
		opts,
	)

	query = query.Order("created_at DESC")
	if opts.Paginator.PerPage > 0 {
		query = query.Limit(int(opts.Paginator.PerPage)).Offset(int(opts.Paginator.Offset()))
	}

	if err := query.Scan(ctx); err != nil {
		return nil, 0, err
	}

	if err := r.setPersonnelCounts(ctx, departments); err != nil {
		return nil, 0, err
	}

	return departments, int64(total), nil
}

func (r *departmentRepo) setPersonnelCounts(ctx context.Context, departments []*crm.Department) error {
	if len(departments) == 0 {
		return nil
	}

	ids := make([]uuid.UUID, 0, len(departments))
	for _, department := range departments {
		ids = append(ids, department.ID)
	}

	var counts []struct {
		DepartmentID   uuid.UUID `bun:"department_id"`
		PersonnelCount int64     `bun:"personnel_count"`
	}

	err := r.inner.NewSelect().
		Model((*crm.Personnel)(nil)).
		Column("department_id").
		ColumnExpr("COUNT(*) AS personnel_count").
		Where("department_id IN (?)", bun.In(ids)).
		Where("personnel.deleted_at IS NULL").
		Group("department_id").
		Scan(ctx, &counts)
	if err != nil {
		return err
	}

	countsByDepartment := make(map[uuid.UUID]int64, len(counts))
	for _, count := range counts {
		countsByDepartment[count.DepartmentID] = count.PersonnelCount
	}

	for _, department := range departments {
		department.PersonnelCount = countsByDepartment[department.ID]
	}

	return nil
}

func filterDepartments(
	query *bun.SelectQuery,
	opts *crm.FindDepartmentOptions,
) *bun.SelectQuery {
	if opts == nil {
		return query
	}

	if opts.ID != uuid.Nil {
		query = query.Where("department.id = ?", opts.ID)
	}

	if opts.Name != "" {
		query = query.Where("department.name ILIKE ?", "%"+strings.TrimSpace(opts.Name)+"%")
	}

	if opts.HeadedBy != uuid.Nil {
		query = query.Where("department.headed_by = ?", opts.HeadedBy)
	}

	return query
}

func (r *departmentRepo) Update(
	ctx context.Context,
	department *crm.Department,
) (*crm.Department, error) {
	ctx, cancel := withContext(ctx)
	defer cancel()

	department.UpdatedAt = time.Now()

	result, err := r.inner.NewUpdate().
		Model(department).
		Where("id = ?", department.ID).
		Column("name", "description", "headed_by", "updated_at").
		Returning("*").
		Exec(ctx)
	if err != nil {
		return nil, err
	}

	if affected, err := result.RowsAffected(); err != nil {
		return nil, err
	} else if affected == 0 {
		return nil, crm.ErrDepartmentNotFound
	}

	return department, nil
}

func (r *departmentRepo) Delete(ctx context.Context, id uuid.UUID) error {
	ctx, cancel := withContext(ctx)
	defer cancel()

	result, err := r.inner.NewDelete().
		Model((*crm.Department)(nil)).
		Where("id = ?", id).
		Exec(ctx)
	if err != nil {
		return err
	}

	if affected, err := result.RowsAffected(); err != nil {
		return err
	} else if affected == 0 {
		return crm.ErrDepartmentNotFound
	}

	return nil
}
