package postgres

import (
	"context"

	"github.com/kraftedhq/build-crm/crm"
	"github.com/uptrace/bun"
)

type personnelTitleRepo struct {
	inner *bun.DB
}

func NewPersonnelTitleRepository(db *bun.DB) crm.PersonnelTitleRepository {
	return &personnelTitleRepo{inner: db}
}

func (r *personnelTitleRepo) Create(ctx context.Context, title *crm.PersonnelTitle) (*crm.PersonnelTitle, error) {
	ctx, cancel := withContext(ctx)
	defer cancel()

	if _, err := r.inner.NewInsert().Model(title).Returning("*").Exec(ctx); err != nil {
		if crm.IsDuplicateUniqueError(err) {
			return nil, crm.ErrPersonnelTitleExists
		}

		return nil, err
	}

	return title, nil
}

func (r *personnelTitleRepo) ListAll(ctx context.Context) ([]*crm.PersonnelTitle, error) {
	ctx, cancel := withContext(ctx)
	defer cancel()

	var titles []*crm.PersonnelTitle
	if err := r.inner.NewSelect().Model(&titles).Order("name ASC").Scan(ctx); err != nil {
		return nil, err
	}

	return titles, nil
}
