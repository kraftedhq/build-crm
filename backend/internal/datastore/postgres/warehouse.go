package postgres

import (
	"context"
	"database/sql"
	"errors"

	"github.com/google/uuid"
	"github.com/kraftedhq/build-crm/crm"
	"github.com/uptrace/bun"
)

type warehouseRepo struct {
	inner *bun.DB
}

func NewWarehouseRepository(db *bun.DB) crm.WarehouseRepository {
	return &warehouseRepo{inner: db}
}

func (r *warehouseRepo) Create(
	ctx context.Context,
	warehouse *crm.Warehouse,
) (*crm.Warehouse, error) {
	ctx, cancel := withContext(ctx)
	defer cancel()

	_, err := r.inner.NewInsert().Model(warehouse).Returning("*").Exec(ctx)
	if err != nil {
		if crm.IsDuplicateUniqueError(err) {
			return nil, crm.ErrWarehouseExists
		}

		return nil, err
	}

	return warehouse, nil
}

func (r *warehouseRepo) List(ctx context.Context, id uuid.UUID) (*crm.Warehouse, error) {
	ctx, cancel := withContext(ctx)
	defer cancel()

	warehouse := new(crm.Warehouse)
	if err := r.inner.NewSelect().Model(warehouse).Where("id = ?", id).Scan(ctx); err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, crm.ErrWarehouseNotFound
		}

		return nil, err
	}

	return warehouse, nil
}

func (r *warehouseRepo) ListAll(ctx context.Context) ([]*crm.Warehouse, int64, error) {
	ctx, cancel := withContext(ctx)
	defer cancel()

	var warehouses []*crm.Warehouse

	total, err := r.inner.NewSelect().
		Model((*crm.Warehouse)(nil)).
		Where("deleted_at IS NULL").
		Count(ctx)
	if err != nil {
		return nil, 0, err
	}

	if err := r.inner.NewSelect().
		Model(&warehouses).
		Order("created_at DESC").
		Scan(ctx); err != nil {
		return nil, 0, err
	}

	return warehouses, int64(total), nil
}

func (r *warehouseRepo) Update(
	ctx context.Context,
	warehouse *crm.Warehouse,
) (*crm.Warehouse, error) {
	ctx, cancel := withContext(ctx)
	defer cancel()

	_, err := r.inner.NewUpdate().
		Model(warehouse).
		Where("id = ?", warehouse.ID).
		OmitZero().
		Returning("*").
		Exec(ctx)
	if err != nil {
		return nil, err
	}

	return warehouse, nil
}

func (r *warehouseRepo) Delete(ctx context.Context, id uuid.UUID) error {
	ctx, cancel := withContext(ctx)
	defer cancel()

	_, err := r.inner.NewDelete().Model((*crm.Warehouse)(nil)).Where("id = ?", id).Exec(ctx)

	return err
}
