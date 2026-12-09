package postgres

import (
	"context"
	"database/sql"
	"errors"

	"github.com/google/uuid"
	"github.com/kraftedhq/build-crm/crm"
	"github.com/uptrace/bun"
)

type contractRepo struct {
	inner        *bun.DB
	codeSequence crm.CodeSequenceRepository
}

func NewContractRepository(db *bun.DB) crm.ContractRepository {
	return &contractRepo{
		inner:        db,
		codeSequence: NewCodeSequenceRepository(db),
	}
}

func (r *contractRepo) Create(ctx context.Context, item *crm.Contract) (*crm.Contract, error) {
	ctx, cancel := withContext(ctx)
	defer cancel()

	number, err := r.codeSequence.NextContractCode(ctx)
	if err != nil {
		return nil, err
	}

	item.Number = number

	if _, err := r.inner.NewInsert().Model(item).Returning("*").Exec(ctx); err != nil {
		if crm.IsDuplicateUniqueError(err) {
			return nil, crm.ErrContractExists
		}

		return nil, err
	}

	return item, nil
}

func (r *contractRepo) List(ctx context.Context, opts *crm.FindContractOptions) (*crm.Contract, error) {
	ctx, cancel := withContext(ctx)
	defer cancel()

	item := new(crm.Contract)

	q := r.inner.NewSelect().Model(item).
		Relation("Customer").
		Relation("Project").
		Relation("Supplier")
	if opts.ID != uuid.Nil {
		q = q.Where("contract.id = ?", opts.ID)
	}

	if opts.TenantID != "" {
		q = q.Where("tenant_id = ?", opts.TenantID)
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
			return nil, crm.ErrContractNotFound
		}

		return nil, err
	}

	return item, nil
}

func (r *contractRepo) ListAll(
	ctx context.Context,
	opts *crm.FindContractOptions,
) ([]*crm.Contract, int64, error) {
	ctx, cancel := withContext(ctx)
	defer cancel()

	var items []*crm.Contract

	countQ := r.inner.NewSelect().Model((*crm.Contract)(nil)).Where("deleted_at IS NULL")
	q := r.inner.NewSelect().Model(&items).
		Relation("Customer").
		Relation("Project").
		Relation("Supplier")

	if opts.TenantID != "" {
		countQ = countQ.Where("tenant_id = ?", opts.TenantID)
		q = q.Where("tenant_id = ?", opts.TenantID)
	}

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

func (r *contractRepo) Update(ctx context.Context, item *crm.Contract) (*crm.Contract, error) {
	ctx, cancel := withContext(ctx)
	defer cancel()

	if _, err := r.inner.NewUpdate().
		Model(item).
		Column("number", "title", "description", "status", "currency_code", "contract_date", "start_date", "end_date", "contract_value", "retention_percent", "payment_terms", "scope_of_work", "customer_id", "project_id", "supplier_id", "notes").
		Where("contract.id = ?", item.ID).
		Returning("*").
		Exec(ctx); err != nil {
		return nil, err
	}

	return r.List(ctx, &crm.FindContractOptions{ID: item.ID})
}

func (r *contractRepo) Delete(ctx context.Context, id uuid.UUID) error {
	ctx, cancel := withContext(ctx)
	defer cancel()

	_, err := r.inner.NewDelete().Model((*crm.Contract)(nil)).Where("contract.id = ?", id).Exec(ctx)

	return err
}
