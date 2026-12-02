package crm

import (
	"context"
	"time"

	"github.com/google/uuid"
	"github.com/uptrace/bun"
)

type PasswordReset struct {
	ID        uuid.UUID  `json:"id"         bun:"type:uuid,default:uuid_generate_v4(),pk"`
	Token     string     `json:"token"      bun:"token,notnull,type:varchar(80)"`
	Status    string     `json:"status"     bun:"status,notnull,type:varchar(10)"`
	UserID    uuid.UUID  `json:"user_id"    bun:"user_id,notnull,type:uuid"`
	CreatedAt time.Time  `json:"created_at" bun:"default:current_timestamp,notnull"`
	UpdatedAt time.Time  `json:"updated_at" bun:"default:current_timestamp,notnull"`
	DeletedAt *time.Time `json:"-"          bun:",soft_delete,nullzero"`

	bun.BaseModel `json:"-" bun:"table:user_password_resets"`
}

type PasswordResetRepository interface {
	Create(context.Context, *PasswordReset) (*PasswordReset, error)
	List(context.Context, uuid.UUID) (*PasswordReset, error)
	Update(context.Context, *PasswordReset) (*PasswordReset, error)
	Delete(context.Context, uuid.UUID) error
}
