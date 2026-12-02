package postgres

import (
	"context"
	"database/sql"
	"errors"

	"github.com/google/uuid"
	"github.com/kraftedhq/build-crm/crm"
	"github.com/uptrace/bun"
)

type passwordRepo struct {
	inner *bun.DB
}

func NewPasswordRepository(db *bun.DB) crm.PasswordRepository {
	return &passwordRepo{
		inner: db,
	}
}

func (p *passwordRepo) Create(ctx context.Context, password *crm.Password) error {
	ctx, cancel := withContext(ctx)
	defer cancel()

	_, err := p.inner.NewInsert().Model(password).Exec(ctx)
	if err != nil {
		return err
	}

	return nil
}

func (p *passwordRepo) List(ctx context.Context, userID uuid.UUID) (*crm.Password, error) {
	ctx, cancel := withContext(ctx)
	defer cancel()

	var password crm.Password

	err := p.inner.NewSelect().Model(&password).Where("user_id = ?", userID).Scan(ctx)
	if errors.Is(err, sql.ErrNoRows) {
		return nil, crm.ErrPasswordNotFound
	}

	return &password, err
}

func (p *passwordRepo) Update(ctx context.Context, password *crm.Password) error {
	ctx, cancel := withContext(ctx)
	defer cancel()

	_, err := p.inner.NewUpdate().Model(password).Where("user_id = ?", password.UserID).Exec(ctx)
	if err != nil {
		return err
	}

	return nil
}
