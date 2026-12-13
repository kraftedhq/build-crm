package crm

import (
	"context"
	"time"

	"github.com/google/uuid"
	"github.com/uptrace/bun"
)

const ErrPersonnelTitleExists = CRMError("personnel title already exists")

type PersonnelTitle struct {
	ID            uuid.UUID `json:"id"         bun:"type:uuid,default:uuid_generate_v4(),pk"`
	Name          string    `json:"name"       bun:"name,notnull,type:varchar(255)"`
	CreatedAt     time.Time `json:"created_at" bun:"default:current_timestamp,notnull"`
	bun.BaseModel `json:"-" bun:"table:personnel_titles"`
}

type PersonnelTitleRepository interface {
	Create(context.Context, *PersonnelTitle) (*PersonnelTitle, error)
	ListAll(context.Context) ([]*PersonnelTitle, error)
}
