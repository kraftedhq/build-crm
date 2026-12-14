package postgres

import (
	"context"
	"errors"

	"github.com/google/uuid"
	"github.com/kraftedhq/build-crm/crm"
	"github.com/uptrace/bun"
)

type stockMovementRepo struct {
	inner        *bun.DB
	codeSequence crm.CodeSequenceRepository
}

func NewStockMovementRepository(db *bun.DB) crm.StockMovementRepository {
	return &stockMovementRepo{inner: db, codeSequence: NewCodeSequenceRepository(db)}
}

func (r *stockMovementRepo) Create(
	ctx context.Context,
	movement *crm.StockMovement,
) (*crm.StockMovement, error) {
	ctx, cancel := withContext(ctx)
	defer cancel()

	if movement.Number == "" {
		number, err := r.codeSequence.NextStockMovementCode(ctx)
		if err != nil {
			return nil, err
		}

		movement.Number = number
	}

	tx, err := r.inner.BeginTx(ctx, nil)
	if err != nil {
		return nil, err
	}
	defer func() { _ = tx.Rollback() }()

	switch movement.MovementType {
	case "IN":
		item := &crm.InventoryItem{
			MaterialID:  movement.MaterialID,
			WarehouseID: movement.WarehouseID,
			Quantity:    movement.Quantity,
		}
		_, err = tx.NewInsert().
			Model(item).
			ModelTableExpr("inventory_items AS existing").
			On("CONFLICT (material_id, warehouse_id) DO UPDATE").
			Set("quantity = existing.quantity + EXCLUDED.quantity").
			Set("deleted_at = NULL").
			Set("updated_at = CURRENT_TIMESTAMP").
			Exec(ctx)
	case "OUT":
		result, updateErr := tx.NewUpdate().
			Model((*crm.InventoryItem)(nil)).
			Set("quantity = quantity - ?", movement.Quantity).
			Set("updated_at = CURRENT_TIMESTAMP").
			Where("material_id = ? AND warehouse_id = ? AND deleted_at IS NULL AND quantity >= ?",
				movement.MaterialID, movement.WarehouseID, movement.Quantity).
			Exec(ctx)
		if updateErr != nil {
			return nil, updateErr
		}

		if count, _ := result.RowsAffected(); count == 0 {
			return nil, errors.New("insufficient inventory quantity")
		}
	default:
		return nil, errors.New("movement type must be IN or OUT")
	}

	if err != nil {
		return nil, err
	}

	if _, err := tx.NewInsert().Model(movement).Returning("*").Exec(ctx); err != nil {
		return nil, err
	}

	if err := tx.Commit(); err != nil {
		return nil, err
	}

	return movement, nil
}

func (r *stockMovementRepo) List(ctx context.Context, id uuid.UUID) (*crm.StockMovement, error) {
	ctx, cancel := withContext(ctx)
	defer cancel()

	movement := new(crm.StockMovement)
	if err := r.inner.NewSelect().Model(movement).Where("id = ?", id).Scan(ctx); err != nil {
		return nil, err
	}

	return movement, nil
}

func (r *stockMovementRepo) ListAll(ctx context.Context) ([]*crm.StockMovement, int64, error) {
	ctx, cancel := withContext(ctx)
	defer cancel()

	var movements []*crm.StockMovement

	total, err := r.inner.NewSelect().
		Model((*crm.StockMovement)(nil)).
		Where("deleted_at IS NULL").
		Count(ctx)
	if err != nil {
		return nil, 0, err
	}

	if err := r.inner.NewSelect().
		Model(&movements).
		Order("created_at DESC").
		Scan(ctx); err != nil {
		return nil, 0, err
	}

	return movements, int64(total), nil
}
