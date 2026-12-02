package postgres

import (
	"context"

	"github.com/google/uuid"
	"github.com/kraftedhq/build-crm/crm"
	"github.com/uptrace/bun"
)

type passwordResetRepo struct{ inner *bun.DB }

func NewPasswordResetRepository(db *bun.DB) crm.PasswordResetRepository {
	return &passwordResetRepo{inner: db}
}

func (r *passwordResetRepo) Create(
	ctx context.Context,
	reset *crm.PasswordReset,
) (*crm.PasswordReset, error) {
	ctx, cancel := withContext(ctx)
	defer cancel()

	_, err := r.inner.NewInsert().Model(reset).Returning("*").Exec(ctx)
	if err != nil {
		return nil, err
	}

	return reset, nil
}

func (r *passwordResetRepo) List(
	ctx context.Context,
	userID uuid.UUID,
) (*crm.PasswordReset, error) {
	ctx, cancel := withContext(ctx)
	defer cancel()

	reset := new(crm.PasswordReset)
	if err := r.inner.NewSelect().Model(reset).Where("user_id = ?", userID).Scan(ctx); err != nil {
		return nil, err
	}

	return reset, nil
}

func (r *passwordResetRepo) Update(
	ctx context.Context,
	reset *crm.PasswordReset,
) (*crm.PasswordReset, error) {
	ctx, cancel := withContext(ctx)
	defer cancel()

	_, err := r.inner.NewUpdate().
		Model(reset).
		Where("id = ?", reset.ID).
		OmitZero().
		Returning("*").
		Exec(ctx)
	if err != nil {
		return nil, err
	}

	return reset, nil
}

func (r *passwordResetRepo) Delete(ctx context.Context, id uuid.UUID) error {
	ctx, cancel := withContext(ctx)
	defer cancel()

	_, err := r.inner.NewDelete().Model((*crm.PasswordReset)(nil)).Where("id = ?", id).Exec(ctx)

	return err
}
