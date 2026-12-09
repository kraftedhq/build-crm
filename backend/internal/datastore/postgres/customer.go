package postgres

import (
	"context"
	"database/sql"
	"errors"

	"github.com/google/uuid"
	"github.com/kraftedhq/build-crm/crm"
	"github.com/uptrace/bun"
)

type customerRepo struct {
	inner        *bun.DB
	codeSequence crm.CodeSequenceRepository
}

func NewCustomerRepository(db *bun.DB) crm.CustomerRepository {
	return &customerRepo{inner: db, codeSequence: NewCodeSequenceRepository(db)}
}

func (r *customerRepo) Create(ctx context.Context, customer *crm.Customer) (*crm.Customer, error) {
	ctx, cancel := withContext(ctx)
	defer cancel()

	number, err := r.codeSequence.NextCustomerCode(ctx)
	if err != nil {
		return nil, err
	}

	customer.GeneratedCustomerNumber = number

	_, err = r.inner.NewInsert().Model(customer).Returning("*").Exec(ctx)
	if err != nil {
		if crm.IsDuplicateUniqueError(err) {
			return nil, crm.ErrCustomerExists
		}

		return nil, err
	}

	return customer, nil
}

func (r *customerRepo) List(
	ctx context.Context,
	opts *crm.FindCustomerOptions,
) (*crm.Customer, error) {
	ctx, cancel := withContext(ctx)
	defer cancel()

	customer := new(crm.Customer)

	query := r.inner.NewSelect().Model(customer)
	if opts.ID != uuid.Nil {
		query = query.Where("id = ?", opts.ID)
	}

	if opts.Email != "" {
		query = query.Where("email_address = ?", opts.Email)
	}

	if err := query.Scan(ctx); err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, crm.ErrCustomerNotFound
		}

		return nil, err
	}

	return customer, nil
}

func (r *customerRepo) ListAll(
	ctx context.Context,
	opts *crm.FindCustomerOptions,
) ([]*crm.Customer, int64, error) {
	ctx, cancel := withContext(ctx)
	defer cancel()

	var customers []*crm.Customer

	countQuery := r.inner.NewSelect().Model((*crm.Customer)(nil)).Where("deleted_at IS NULL")
	query := r.inner.NewSelect().Model(&customers)

	if opts.ID != uuid.Nil {
		countQuery = countQuery.Where("id = ?", opts.ID)
		query = query.Where("id = ?", opts.ID)
	}

	if opts.Email != "" {
		countQuery = countQuery.Where("email_address = ?", opts.Email)
		query = query.Where("email_address = ?", opts.Email)
	}

	if opts.Search != "" {
		pattern := "%" + opts.Search + "%"
		searchClause := "(first_name ILIKE ? OR other_name ILIKE ? OR email_address ILIKE ? OR (first_name || ' ' || other_name) ILIKE ?)"
		countQuery = countQuery.Where(searchClause, pattern, pattern, pattern, pattern)
		query = query.Where(searchClause, pattern, pattern, pattern, pattern)
	}

	if opts.Status.IsValid() {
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

	return customers, int64(total), nil
}

func (r *customerRepo) Update(ctx context.Context, customer *crm.Customer) (*crm.Customer, error) {
	ctx, cancel := withContext(ctx)
	defer cancel()

	_, err := r.inner.NewUpdate().
		Model(customer).
		Where("id = ?", customer.ID).
		OmitZero().
		Returning("*").
		Exec(ctx)
	if err != nil {
		return nil, err
	}

	return customer, nil
}

func (r *customerRepo) Delete(ctx context.Context, id uuid.UUID) error {
	ctx, cancel := withContext(ctx)
	defer cancel()

	_, err := r.inner.NewDelete().Model((*crm.Customer)(nil)).Where("id = ?", id).Exec(ctx)

	return err
}
