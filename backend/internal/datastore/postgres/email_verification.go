package postgres

import (
	"context"

	"github.com/kraftedhq/build-crm/crm"
	"github.com/uptrace/bun"
)

type emailRepo struct {
	inner *bun.DB
}

func NewEmailRepository(db *bun.DB) crm.EmailVerificationRepository {
	return &emailRepo{
		inner: db,
	}
}

func (ev *emailRepo) Create(ctx context.Context, emailVerification *crm.EmailVerification) error {
	ctx, cancel := withContext(ctx)
	defer cancel()

	_, err := ev.inner.NewInsert().Model(emailVerification).Exec(ctx)
	if err != nil {
		return err
	}

	return nil
}

func (ev *emailRepo) Delete(ctx context.Context, token string) error {
	ctx, cancel := withContext(ctx)
	defer cancel()

	_, err := ev.inner.NewDelete().
		Model((*crm.EmailVerification)(nil)).
		Where("token = ?", token).
		Exec(ctx)

	return err
}

func (ev *emailRepo) List(ctx context.Context, token string) (*crm.EmailVerification, error) {
	ctx, cancel := withContext(ctx)
	defer cancel()

	verification := new(crm.EmailVerification)

	err := ev.inner.NewSelect().Model(verification).Where("token = ?", token).Scan(ctx)
	if err != nil {
		return nil, err
	}

	return verification, nil
}
