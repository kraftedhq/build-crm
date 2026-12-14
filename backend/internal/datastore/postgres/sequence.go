package postgres

import (
	"context"
	"fmt"
	"strings"

	"github.com/kraftedhq/build-crm/crm"
	"github.com/uptrace/bun"
)

type codeSequenceRepo struct{ inner *bun.DB }

func NewCodeSequenceRepository(db *bun.DB) crm.CodeSequenceRepository {
	return &codeSequenceRepo{inner: db}
}

func (r *codeSequenceRepo) NextCode(ctx context.Context, entity string) (string, error) {
	ctx, cancel := withContext(ctx)
	defer cancel()

	sequence := new(crm.CodeSequence)

	err := r.inner.NewRaw(`
		INSERT INTO code_sequences (entity, prefix, current_value, padding)
		VALUES (?, ?, 1, 4)
		ON CONFLICT (entity) DO UPDATE SET
			current_value = code_sequences.current_value + 1,
			updated_at = CURRENT_TIMESTAMP
		RETURNING entity, prefix, current_value, padding, updated_at
	`, entity, strings.ToUpper(entity)).Scan(ctx, sequence)
	if err != nil {
		return "", err
	}

	return fmt.Sprintf("%s-%0*d", sequence.Prefix, sequence.Padding, sequence.CurrentValue), nil
}

func (r *codeSequenceRepo) NextCustomerCode(ctx context.Context) (string, error) {
	return r.NextCode(ctx, "customer")
}

func (r *codeSequenceRepo) NextWorkActivityCode(ctx context.Context) (string, error) {
	return r.NextCode(ctx, "work_activity")
}

func (r *codeSequenceRepo) NextQuotationCode(ctx context.Context) (string, error) {
	return r.NextCode(ctx, "quotation")
}

func (r *codeSequenceRepo) NextRequisitionCode(ctx context.Context) (string, error) {
	return r.NextCode(ctx, "requisition")
}

func (r *codeSequenceRepo) NextProjectCode(ctx context.Context) (string, error) {
	return r.NextCode(ctx, "project")
}

func (r *codeSequenceRepo) NextContractCode(ctx context.Context) (string, error) {
	return r.NextCode(ctx, "contract")
}

func (r *codeSequenceRepo) NextPurchaseOrderCode(ctx context.Context) (string, error) {
	return r.NextCode(ctx, "purchase_order")
}

func (r *codeSequenceRepo) NextSupplierCode(ctx context.Context) (string, error) {
	return r.NextCode(ctx, "supplier")
}

func (r *codeSequenceRepo) NextStockMovementCode(ctx context.Context) (string, error) {
	return r.NextCode(ctx, "stock_movement")
}

func (r *codeSequenceRepo) NextDepartmentCode(ctx context.Context) (string, error) {
	return r.NextCode(ctx, "department")
}

func (r *codeSequenceRepo) NextPersonnelCode(ctx context.Context) (string, error) {
	ctx, cancel := withContext(ctx)
	defer cancel()

	sequence := new(crm.CodeSequence)

	err := r.inner.NewRaw(`
		INSERT INTO code_sequences (entity, prefix, current_value, padding)
		VALUES ('personnel', 'PERSONNEL', 1, 0)
		ON CONFLICT (entity) DO UPDATE SET
			current_value = code_sequences.current_value + 1,
			padding = 0,
			updated_at = CURRENT_TIMESTAMP
		RETURNING entity, prefix, current_value, padding, updated_at
	`).Scan(ctx, sequence)
	if err != nil {
		return "", err
	}

	return fmt.Sprintf("%d", sequence.CurrentValue), nil
}
