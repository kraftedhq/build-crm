package postgres

import (
	"context"
	"database/sql"

	"github.com/google/uuid"
	"github.com/kraftedhq/build-crm/crm"
	"github.com/uptrace/bun"
)

type supplierRepo struct {
	inner        *bun.DB
	codeSequence crm.CodeSequenceRepository
}

func NewSupplierRepository(db *bun.DB) crm.SupplierRepository {
	return &supplierRepo{inner: db, codeSequence: NewCodeSequenceRepository(db)}
}

func (r *supplierRepo) Create(ctx context.Context, supplier *crm.Supplier) (*crm.Supplier, error) {
	ctx, cancel := withContext(ctx)
	defer cancel()

	if supplier.Number == "" {
		number, err := r.codeSequence.NextSupplierCode(ctx)
		if err != nil {
			return nil, err
		}

		supplier.Number = number
	}

	if _, err := r.inner.NewInsert().Model(supplier).Returning("*").Exec(ctx); err != nil {
		if crm.IsDuplicateUniqueError(err) {
			return nil, crm.ErrSupplierExists
		}

		return nil, err
	}

	return supplier, nil
}

func (r *supplierRepo) List(
	ctx context.Context,
	opts *crm.FindSupplierOptions,
) (*crm.Supplier, error) {
	ctx, cancel := withContext(ctx)
	defer cancel()

	supplier := new(crm.Supplier)

	query := r.inner.NewSelect().Model(supplier)
	if opts.ID != uuid.Nil {
		query = query.Where("id = ?", opts.ID)
	}

	if opts.Name != "" {
		query = query.Where("name ILIKE ?", "%"+opts.Name+"%")
	}

	if opts.EmailAddress != "" {
		query = query.Where("email_address = ?", opts.EmailAddress)
	}

	if opts.PhoneNumber != "" {
		query = query.Where("phone_number = ?", opts.PhoneNumber)
	}

	if opts.Status != "" {
		query = query.Where("status = ?", opts.Status)
	}

	if err := query.Scan(ctx); err != nil {
		if err == sql.ErrNoRows {
			return nil, crm.ErrSupplierNotFound
		}

		return nil, err
	}

	return supplier, nil
}

func (r *supplierRepo) ListAll(
	ctx context.Context,
	opts *crm.FindSupplierOptions,
) ([]*crm.Supplier, int64, error) {
	ctx, cancel := withContext(ctx)
	defer cancel()

	var suppliers []*crm.Supplier

	countQuery := r.inner.NewSelect().Model((*crm.Supplier)(nil)).Where("deleted_at IS NULL")
	query := r.inner.NewSelect().Model(&suppliers)

	if opts.ID != uuid.Nil {
		countQuery = countQuery.Where("id = ?", opts.ID)
		query = query.Where("id = ?", opts.ID)
	}

	if opts.Name != "" {
		countQuery = countQuery.Where("name ILIKE ?", "%"+opts.Name+"%")
		query = query.Where("name ILIKE ?", "%"+opts.Name+"%")
	}

	if opts.EmailAddress != "" {
		countQuery = countQuery.Where("email_address = ?", opts.EmailAddress)
		query = query.Where("email_address = ?", opts.EmailAddress)
	}

	if opts.PhoneNumber != "" {
		countQuery = countQuery.Where("phone_number = ?", opts.PhoneNumber)
		query = query.Where("phone_number = ?", opts.PhoneNumber)
	}

	if opts.Number != "" {
		countQuery = countQuery.Where("number = ?", opts.Number)
		query = query.Where("number = ?", opts.Number)
	}

	if opts.Status != "" {
		countQuery = countQuery.Where("status = ?", opts.Status)
		query = query.Where("status = ?", opts.Status)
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

	return suppliers, int64(total), nil
}

func (r *supplierRepo) Update(ctx context.Context, supplier *crm.Supplier) (*crm.Supplier, error) {
	ctx, cancel := withContext(ctx)
	defer cancel()

	_, err := r.inner.NewUpdate().
		Model(supplier).
		Where("id = ?", supplier.ID).
		OmitZero().
		Returning("*").
		Exec(ctx)
	if err != nil {
		return nil, err
	}

	return supplier, nil
}

func (r *supplierRepo) Delete(ctx context.Context, id uuid.UUID) error {
	ctx, cancel := withContext(ctx)
	defer cancel()

	_, err := r.inner.NewDelete().Model((*crm.Supplier)(nil)).Where("id = ?", id).Exec(ctx)

	return err
}

const (
	ErrSupplierNotFound = crm.CRMError("supplier not found")
	ErrInvalidArgument  = crm.CRMError("invalid argument")
	supplierErrInternal = crm.CRMError("internal error")
)
