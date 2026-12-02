package crm

import "embed"

//go:embed internal/datastore/postgres/migrations
var Migrations embed.FS
