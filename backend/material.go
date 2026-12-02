package crm

import (
	"context"
	"strings"
	"time"

	"github.com/google/uuid"
	"github.com/uptrace/bun"
)

type Material struct {
	ID            uuid.UUID  `json:"id"         bun:"type:uuid,default:uuid_generate_v4(),pk"`
	Name          string     `json:"name"       bun:"name,notnull,type:varchar(100)"`
	UnitCost      float64    `json:"unit_cost"  bun:"unit_cost,type:numeric"`
	CreatedAt     time.Time  `json:"created_at" bun:"default:current_timestamp,notnull"`
	UpdatedAt     time.Time  `json:"updated_at" bun:"default:current_timestamp,notnull"`
	DeletedAt     *time.Time `json:"-"          bun:",soft_delete,nullzero"`
	bun.BaseModel `json:"-" bun:"table:materials"`
}

func FormatNameIdentifier(name string) string {
	replacer := strings.NewReplacer(" ", "_", "-", "", "(", "", ")", "", "@", "", ".", "")
	return strings.ToLower(replacer.Replace(name))
}

type FindMaterialOptions struct {
	ID        uuid.UUID `json:"id"`
	Name      string    `json:"name"`
	Paginator Paginator
}

type MaterialRepository interface {
	Create(context.Context, *Material) (*Material, error)
	List(context.Context, *FindMaterialOptions) (*Material, error)
	ListAll(context.Context, *FindMaterialOptions) ([]*Material, int64, error)
	Update(context.Context, *Material) (*Material, error)
	Delete(context.Context, uuid.UUID) error
}
