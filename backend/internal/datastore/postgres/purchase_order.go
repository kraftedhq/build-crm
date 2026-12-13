package postgres

import (
	"context"
	"database/sql"
	"errors"

	"github.com/google/uuid"
	"github.com/kraftedhq/build-crm/crm"
	"github.com/uptrace/bun"
)

type purchaseOrderRepo struct {
	inner        *bun.DB
	codeSequence crm.CodeSequenceRepository
}

func NewPurchaseOrderRepository(db *bun.DB) crm.PurchaseOrderRepository {
	return &purchaseOrderRepo{
		inner:        db,
		codeSequence: NewCodeSequenceRepository(db),
	}
}

func (r *purchaseOrderRepo) Create(ctx context.Context, item *crm.PurchaseOrder) (*crm.PurchaseOrder, error) {
	ctx, cancel := withContext(ctx)
	defer cancel()

	if item.Number == "" {
		number, err := r.codeSequence.NextPurchaseOrderCode(ctx)
		if err != nil {
			return nil, err
		}

		item.Number = number
	}

	if _, err := r.inner.NewInsert().Model(item).Returning("*").Exec(ctx); err != nil {
		if crm.IsDuplicateUniqueError(err) {
			return nil, crm.ErrPurchaseOrderExists
		}

		return nil, err
	}

	return item, nil
}

func (r *purchaseOrderRepo) List(ctx context.Context, opts *crm.FindPurchaseOrderOptions) (*crm.PurchaseOrder, error) {
	ctx, cancel := withContext(ctx)
	defer cancel()

	item := new(crm.PurchaseOrder)

	q := r.inner.NewSelect().Model(item).
		Relation("Project").
		Relation("Requisition").
		Relation("Supplier")
	if opts.ID != uuid.Nil {
		q = q.Where("purchase_order.id = ?", opts.ID)
	}

	if opts.ProjectID != uuid.Nil {
		q = q.Where("project_id = ?", opts.ProjectID)
	}

	if opts.SupplierID != uuid.Nil {
		q = q.Where("supplier_id = ?", opts.SupplierID)
	}

	if opts.Status != "" {
		q = q.Where("status = ?", opts.Status)
	}

	if err := q.Scan(ctx); err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, crm.ErrPurchaseOrderNotFound
		}

		return nil, err
	}

	return item, nil
}

func (r *purchaseOrderRepo) ListAll(
	ctx context.Context,
	opts *crm.FindPurchaseOrderOptions,
) ([]*crm.PurchaseOrder, int64, error) {
	ctx, cancel := withContext(ctx)
	defer cancel()

	var items []*crm.PurchaseOrder

	countQ := r.inner.NewSelect().Model((*crm.PurchaseOrder)(nil)).Where("deleted_at IS NULL")
	q := r.inner.NewSelect().Model(&items).
		Relation("Project").
		Relation("Requisition").
		Relation("Supplier")

	if opts.ProjectID != uuid.Nil {
		countQ = countQ.Where("project_id = ?", opts.ProjectID)
		q = q.Where("project_id = ?", opts.ProjectID)
	}

	if opts.SupplierID != uuid.Nil {
		countQ = countQ.Where("supplier_id = ?", opts.SupplierID)
		q = q.Where("supplier_id = ?", opts.SupplierID)
	}

	if opts.Status != "" {
		countQ = countQ.Where("status = ?", opts.Status)
		q = q.Where("status = ?", opts.Status)
	}

	q = q.Order("created_at DESC")

	total, err := countQ.Count(ctx)
	if err != nil {
		return nil, 0, err
	}

	if opts.Paginator.PerPage > 0 {
		q = q.Limit(int(opts.Paginator.PerPage)).Offset(int(opts.Paginator.Offset()))
	}

	if err := q.Scan(ctx); err != nil {
		return nil, 0, err
	}

	return items, int64(total), nil
}

func (r *purchaseOrderRepo) Update(ctx context.Context, item *crm.PurchaseOrder) (*crm.PurchaseOrder, error) {
	ctx, cancel := withContext(ctx)
	defer cancel()

	if _, err := r.inner.NewUpdate().
		Model(item).
		Where("id = ?", item.ID).
		OmitZero().
		Returning("*").
		Exec(ctx); err != nil {
		return nil, err
	}

	return item, nil
}

func (r *purchaseOrderRepo) Delete(ctx context.Context, id uuid.UUID) error {
	ctx, cancel := withContext(ctx)
	defer cancel()

	_, err := r.inner.NewDelete().Model((*crm.PurchaseOrder)(nil)).Where("id = ?", id).Exec(ctx)

	return err
}
