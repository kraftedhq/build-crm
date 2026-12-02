package postgres

import (
	"context"

	"github.com/google/uuid"
	"github.com/kraftedhq/build-crm/crm"
	"github.com/uptrace/bun"
)

type stockMovementRepo struct{ inner *bun.DB }

func NewStockMovementRepository(db *bun.DB) crm.StockMovementRepository {
	return &stockMovementRepo{inner: db}
}

func (r *stockMovementRepo) Create(
	ctx context.Context,
	movement *crm.StockMovement,
) (*crm.StockMovement, error) {
	ctx, cancel := withContext(ctx)
	defer cancel()

	_, err := r.inner.NewInsert().Model(movement).Returning("*").Exec(ctx)
	if err != nil {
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
		Order("movement_date DESC").
		Scan(ctx); err != nil {
		return nil, 0, err
	}

	return movements, int64(total), nil
}
