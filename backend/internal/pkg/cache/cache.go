package cache

import (
	"context"
	"time"

	"github.com/kraftedhq/build-crm/crm"
)

const (
	ErrCacheMiss = crm.CRMError("cache has been missed")
)

type Cache interface {
	Add(context.Context, string, []byte, time.Duration) error
	Exists(context.Context, string) (bool, error)
	Get(context.Context, string) ([]byte, error)
}
