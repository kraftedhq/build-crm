package postgres

import (
	"context"
	"errors"

	"github.com/google/uuid"
	"github.com/kraftedhq/build-crm/crm"
	"github.com/uptrace/bun"
)

type inventoryItemRepo struct{ inner *bun.DB }

func NewInventoryItemRepository(db *bun.DB) crm.InventoryItemRepository {
	return &inventoryItemRepo{inner: db}
}

func (r *inventoryItemRepo) Create(
	ctx context.Context,
	item *crm.InventoryItem,
) (*crm.InventoryItem, error) {
	ctx, cancel := withContext(ctx)
	defer cancel()

	_, err := r.inner.NewInsert().Model(item).Returning("*").Exec(ctx)
	if err != nil {
		return nil, err
	}

	return item, nil
}

func (r *inventoryItemRepo) List(ctx context.Context, id uuid.UUID) (*crm.InventoryItem, error) {
	ctx, cancel := withContext(ctx)
	defer cancel()

	item := new(crm.InventoryItem)
	if err := r.inner.NewSelect().Model(item).Where("id = ?", id).Scan(ctx); err != nil {
		return nil, err
	}

	return item, nil
}

func (r *inventoryItemRepo) ListAll(ctx context.Context) ([]*crm.InventoryItem, int64, error) {
	ctx, cancel := withContext(ctx)
	defer cancel()

	var items []*crm.InventoryItem

	total, err := r.inner.NewSelect().
		Model((*crm.InventoryItem)(nil)).
		Where("deleted_at IS NULL").
		Count(ctx)
	if err != nil {
		return nil, 0, err
	}

	if err := r.inner.NewSelect().Model(&items).Order("created_at DESC").Scan(ctx); err != nil {
		return nil, 0, err
	}

	return items, int64(total), nil
}

func (r *inventoryItemRepo) Update(
	ctx context.Context,
	item *crm.InventoryItem,
) (*crm.InventoryItem, error) {
	ctx, cancel := withContext(ctx)
	defer cancel()

	_, err := r.inner.NewUpdate().
		Model(item).
		Where("id = ?", item.ID).
		Returning("*").
		Exec(ctx)
	if err != nil {
		return nil, err
	}

	return item, nil
}

func (r *inventoryItemRepo) Delete(ctx context.Context, id uuid.UUID) error {
	ctx, cancel := withContext(ctx)
	defer cancel()

	_, err := r.inner.NewDelete().Model((*crm.InventoryItem)(nil)).Where("id = ?", id).Exec(ctx)

	return err
}

type materialAllocationRepo struct{ inner *bun.DB }

func NewMaterialAllocationRepository(db *bun.DB) crm.MaterialAllocationRepository {
	return &materialAllocationRepo{inner: db}
}

func (r *materialAllocationRepo) Create(
	ctx context.Context,
	allocation *crm.MaterialAllocation,
) (*crm.MaterialAllocation, error) {
	ctx, cancel := withContext(ctx)
	defer cancel()

	tx, err := r.inner.BeginTx(ctx, nil)
	if err != nil {
		return nil, err
	}
	defer func() { _ = tx.Rollback() }()

	result, err := tx.NewUpdate().
		Model((*crm.InventoryItem)(nil)).
		Set("quantity = quantity - ?", allocation.Quantity).
		Set("updated_at = CURRENT_TIMESTAMP").
		Where("material_id = ? AND warehouse_id = ? AND deleted_at IS NULL AND quantity >= ?",
			allocation.MaterialID, allocation.WarehouseID, allocation.Quantity).
		Exec(ctx)
	if err != nil {
		return nil, err
	}

	if count, _ := result.RowsAffected(); count == 0 {
		return nil, errors.New("insufficient inventory quantity")
	}

	if _, err := tx.NewInsert().Model(allocation).Returning("*").Exec(ctx); err != nil {
		return nil, err
	}

	if err := tx.Commit(); err != nil {
		return nil, err
	}

	return allocation, nil
}

func (r *materialAllocationRepo) List(
	ctx context.Context,
	id uuid.UUID,
) (*crm.MaterialAllocation, error) {
	ctx, cancel := withContext(ctx)
	defer cancel()

	allocation := new(crm.MaterialAllocation)
	if err := r.inner.NewSelect().Model(allocation).Where("id = ?", id).Scan(ctx); err != nil {
		return nil, err
	}

	return allocation, nil
}

func (r *materialAllocationRepo) ListAll(
	ctx context.Context,
) ([]*crm.MaterialAllocation, int64, error) {
	ctx, cancel := withContext(ctx)
	defer cancel()

	var allocations []*crm.MaterialAllocation

	total, err := r.inner.NewSelect().
		Model((*crm.MaterialAllocation)(nil)).
		Where("deleted_at IS NULL").
		Count(ctx)
	if err != nil {
		return nil, 0, err
	}

	if err := r.inner.NewSelect().
		Model(&allocations).
		Order("created_at DESC").
		Scan(ctx); err != nil {
		return nil, 0, err
	}

	return allocations, int64(total), nil
}

func (r *materialAllocationRepo) Update(
	ctx context.Context,
	allocation *crm.MaterialAllocation,
) (*crm.MaterialAllocation, error) {
	ctx, cancel := withContext(ctx)
	defer cancel()

	_, err := r.inner.NewUpdate().
		Model(allocation).
		Where("id = ?", allocation.ID).
		OmitZero().
		Returning("*").
		Exec(ctx)
	if err != nil {
		return nil, err
	}

	return allocation, nil
}
