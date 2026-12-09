package postgres

import (
	"context"
	"database/sql"
	"errors"

	"github.com/google/uuid"
	"github.com/kraftedhq/build-crm/crm"
	"github.com/uptrace/bun"
)

type quotationRepo struct {
	inner        *bun.DB
	codeSequence crm.CodeSequenceRepository
}

func NewQuotationRepository(db *bun.DB) crm.QuotationRepository {
	return &quotationRepo{inner: db, codeSequence: NewCodeSequenceRepository(db)}
}

func (r *quotationRepo) Create(
	ctx context.Context,
	quotation *crm.Quotation,
) (*crm.Quotation, error) {
	ctx, cancel := withContext(ctx)
	defer cancel()

	tx, err := r.inner.BeginTx(ctx, nil)
	if err != nil {
		return nil, err
	}
	defer func() { _ = tx.Rollback() }()

	if quotation.QuotationNumber == "" {
		quotationNumber, err := r.codeSequence.NextQuotationCode(ctx)
		if err != nil {
			return nil, err
		}

		quotation.QuotationNumber = quotationNumber
	}

	_, err = tx.NewInsert().Model(quotation).Returning("*").Exec(ctx)
	if err != nil {
		if crm.IsDuplicateUniqueError(err) {
			return nil, crm.ErrQuotationExists
		}

		return nil, err
	}

	for index := range quotation.Lines {
		quotation.Lines[index].QuotationID = quotation.ID
		if _, err := tx.NewInsert().Model(&quotation.Lines[index]).Returning("*").Exec(ctx); err != nil {
			return nil, err
		}
	}

	if err := tx.Commit(); err != nil {
		return nil, err
	}

	return quotation, nil
}

func (r *quotationRepo) List(
	ctx context.Context,
	opts *crm.FindQuotationOptions,
) (*crm.Quotation, error) {
	ctx, cancel := withContext(ctx)
	defer cancel()

	quotation := new(crm.Quotation)

	query := r.inner.NewSelect().
		Model(quotation).
		Relation("Customer").
		Relation("Lines").
		Relation("Parties")
	if opts.ID != uuid.Nil {
		query = query.Where("quotation.id = ?", opts.ID)
	}

	if opts.TenantID != "" {
		query = query.Where("quotation.tenant_id = ?", opts.TenantID)
	}

	if opts.CustomerID != uuid.Nil {
		query = query.Where("quotation.customer_id = ?", opts.CustomerID)
	}

	if opts.Status != "" {
		query = query.Where("quotation.status = ?", opts.Status)
	}

	if err := query.Scan(ctx); err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, crm.ErrQuotationNotFound
		}

		return nil, err
	}

	return quotation, nil
}

func (r *quotationRepo) ListAll(
	ctx context.Context,
	opts *crm.FindQuotationOptions,
) ([]*crm.Quotation, int64, error) {
	ctx, cancel := withContext(ctx)
	defer cancel()

	var quotations []*crm.Quotation

	countQuery := r.inner.NewSelect().Model((*crm.Quotation)(nil)).Where("deleted_at IS NULL")
	query := r.inner.NewSelect().
		Model(&quotations).
		Relation("Customer").
		Relation("Lines").
		Relation("Parties")

	if opts.ID != uuid.Nil {
		countQuery = countQuery.Where("quotation.id = ?", opts.ID)
		query = query.Where("quotation.id = ?", opts.ID)
	}

	if opts.TenantID != "" {
		countQuery = countQuery.Where("quotation.tenant_id = ?", opts.TenantID)
		query = query.Where("quotation.tenant_id = ?", opts.TenantID)
	}

	if opts.CustomerID != uuid.Nil {
		countQuery = countQuery.Where("quotation.customer_id = ?", opts.CustomerID)
		query = query.Where("quotation.customer_id = ?", opts.CustomerID)
	}

	if opts.Status != "" {
		countQuery = countQuery.Where("quotation.status = ?", opts.Status)
		query = query.Where("quotation.status = ?", opts.Status)
	}

	query = query.Order("quotation.created_at DESC")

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

	return quotations, int64(total), nil
}

func (r *quotationRepo) Update(
	ctx context.Context,
	quotation *crm.Quotation,
) (*crm.Quotation, error) {
	ctx, cancel := withContext(ctx)
	defer cancel()

	_, err := r.inner.NewUpdate().
		Model(quotation).
		Where("id = ?", quotation.ID).
		OmitZero().
		Returning("*").
		Exec(ctx)
	if err != nil {
		return nil, err
	}

	return quotation, nil
}

func (r *quotationRepo) Delete(ctx context.Context, id uuid.UUID) error {
	ctx, cancel := withContext(ctx)
	defer cancel()

	_, err := r.inner.NewDelete().Model((*crm.Quotation)(nil)).Where("id = ?", id).Exec(ctx)

	return err
}

type quotationLineRepo struct{ inner *bun.DB }

func NewQuotationLineRepository(db *bun.DB) crm.QuotationLineRepository {
	return &quotationLineRepo{inner: db}
}

func (r *quotationLineRepo) Create(
	ctx context.Context,
	line *crm.QuotationLine,
) (*crm.QuotationLine, error) {
	ctx, cancel := withContext(ctx)
	defer cancel()

	_, err := r.inner.NewInsert().Model(line).Returning("*").Exec(ctx)
	if err != nil {
		return nil, err
	}

	return line, nil
}

func (r *quotationLineRepo) List(ctx context.Context, id uuid.UUID) (*crm.QuotationLine, error) {
	ctx, cancel := withContext(ctx)
	defer cancel()

	line := new(crm.QuotationLine)
	if err := r.inner.NewSelect().Model(line).Where("id = ?", id).Scan(ctx); err != nil {
		return nil, err
	}

	return line, nil
}

func (r *quotationLineRepo) ListAll(
	ctx context.Context,
	quotationID uuid.UUID,
) ([]*crm.QuotationLine, int64, error) {
	ctx, cancel := withContext(ctx)
	defer cancel()

	var lines []*crm.QuotationLine

	total, err := r.inner.NewSelect().
		Model((*crm.QuotationLine)(nil)).
		Where("quotation_id = ?", quotationID).
		Where("deleted_at IS NULL").
		Count(ctx)
	if err != nil {
		return nil, 0, err
	}

	if err := r.inner.NewSelect().
		Model(&lines).
		Where("quotation_id = ?", quotationID).
		Order("line_number ASC").
		Scan(ctx); err != nil {
		return nil, 0, err
	}

	return lines, int64(total), nil
}

func (r *quotationLineRepo) Update(
	ctx context.Context,
	line *crm.QuotationLine,
) (*crm.QuotationLine, error) {
	ctx, cancel := withContext(ctx)
	defer cancel()

	_, err := r.inner.NewUpdate().
		Model(line).
		Where("id = ?", line.ID).
		OmitZero().
		Returning("*").
		Exec(ctx)
	if err != nil {
		return nil, err
	}

	return line, nil
}

func (r *quotationLineRepo) Delete(ctx context.Context, id uuid.UUID) error {
	ctx, cancel := withContext(ctx)
	defer cancel()

	_, err := r.inner.NewDelete().Model((*crm.QuotationLine)(nil)).Where("id = ?", id).Exec(ctx)

	return err
}

type quotationPartyRepo struct{ inner *bun.DB }

func NewQuotationPartyRepository(db *bun.DB) crm.QuotationPartyRepository {
	return &quotationPartyRepo{inner: db}
}

func (r *quotationPartyRepo) Create(
	ctx context.Context,
	party *crm.QuotationParty,
) (*crm.QuotationParty, error) {
	ctx, cancel := withContext(ctx)
	defer cancel()

	_, err := r.inner.NewInsert().Model(party).Returning("*").Exec(ctx)
	if err != nil {
		return nil, err
	}

	return party, nil
}

func (r *quotationPartyRepo) ListAll(
	ctx context.Context,
	quotationID uuid.UUID,
) ([]*crm.QuotationParty, int64, error) {
	ctx, cancel := withContext(ctx)
	defer cancel()

	var parties []*crm.QuotationParty

	total, err := r.inner.NewSelect().
		Model((*crm.QuotationParty)(nil)).
		Where("quotation_id = ?", quotationID).
		Where("deleted_at IS NULL").
		Count(ctx)
	if err != nil {
		return nil, 0, err
	}

	if err := r.inner.NewSelect().
		Model(&parties).
		Where("quotation_id = ?", quotationID).
		Order("created_at DESC").
		Scan(ctx); err != nil {
		return nil, 0, err
	}

	return parties, int64(total), nil
}

func (r *quotationPartyRepo) Delete(ctx context.Context, id uuid.UUID) error {
	ctx, cancel := withContext(ctx)
	defer cancel()

	_, err := r.inner.NewDelete().Model((*crm.QuotationParty)(nil)).Where("id = ?", id).Exec(ctx)

	return err
}
