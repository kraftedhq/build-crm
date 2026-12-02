# Construction CRM — Backend

A secure, multi-tenant CRM backend for construction companies, contractors, developers, and building suppliers. It centralizes customer relationships, projects, quotations, materials, inventory, personnel, work activities, and operational audit trails in one API.

This directory contains the Go backend service that powers the construction CRM. It is designed to help teams manage the complete commercial and operational flow, from the first customer inquiry through quotation, project execution, material delivery, invoicing hand-off, and ongoing support.

## Construction CRM Capabilities

### Customer Management

Maintain company and contact records for property owners, architects, engineers, contractors, subcontractors, suppliers, and project stakeholders. Track communications and customer history across projects and quotations.

### Projects and Work Activities

Organize work by construction project, site, phase, activity, assigned personnel, and completion status. The API provides a foundation for recording site progress and accountability across construction teams.

### Quotations

Create, update, and track quotations for construction services and materials. Store quotation details and supporting information while keeping a traceable history of commercial decisions.

### Materials and Inventory

Manage material catalogs, pricing, stock levels, suppliers, and inventory movements. Material-price records help teams produce consistent estimates and respond to changes in building supply costs.

### Personnel and Workforce

Maintain employee and workforce records, roles, assignments, and activity access. Role-based permissions help restrict sensitive commercial, financial, and project data.

### Event and Audit Tracking

Capture HTTP activity and explicit audit events across the platform, including who performed an action, when it occurred, from where, and relevant metadata. This supports internal controls, dispute resolution, compliance reviews, and project accountability.

All records are associated with an organization in a multi-tenant model, keeping each construction company and its projects, customers, inventory, and audit trail isolated.

## Features

- **Multi-Tenant Architecture**: Organization-based access control with role-based permissions
- **RESTful API**: Endpoints for customers, projects, quotations, materials, inventory, personnel, and system administration
- **JWT Authentication**: Secure token-based authentication with optional OAuth integration
- **Activity Auditing**: Structured records for authentication, system actions, API events, and operational changes
- **PostgreSQL Backend**: Reliable relational storage with migration support via `golang-migrate`
- **Compliance Support**: Foundations for GDPR and data-access controls, project audit trails, and operational monitoring
- **API Documentation**: Swagger/OpenAPI documentation for integration by web and mobile applications
 
## Database Migrations

CRM uses the `golang-migrate` tool for schema migrations.

### Install CLI

```bash
go install -tags 'postgres' github.com/golang-migrate/migrate/v4/cmd/migrate@latest
```

Ensure your `$GOBIN` (often `$GOPATH/bin`) is on your `PATH` so the `migrate` command is available.

### Configuration

Database connection information is sourced through Viper defaults in `config/config.go`. Override a value by exporting an environment variable matching the configuration key with dots replaced by underscores. For example:

```bash
export DATABASE_DB_PASSWORD=secret
```

### Run Migrations

Using the Make or Task targets available in this repository:

```bash
make migrate                 # apply all up migrations
make migrate-down            # roll back the last migration
make migrate-force VERSION=2 # force a migration version
make migrate-create NAME=add_new_table
```

Direct CLI example:

```bash
migrate -path ./migrations -database "postgres://$DB_USER:$DB_PASSWORD@$DB_HOST:$DB_PORT/$DB_NAME?sslmode=$DB_SSLMODE" up
```

### Creating a Migration

```bash
make migrate-create NAME=add_project_milestones
```

This creates an up/down migration pair. Edit both SQL files, then apply the migration:

```bash
make migrate
```

### Go Migration Runner

Migrations can also be run programmatically:

```bash
go run cmd/migrate/main.go -action=up
go run cmd/migrate/main.go -action=down -steps=1
go run cmd/migrate/main.go -action=force -version=2
go run cmd/migrate/main.go -action=version
```

Flags:

- `-path`: migrations directory (default `./migrations`)
- `-action`: `up|down|force|version`
- `-steps`: number of migrations to roll back (default `1`)
- `-version`: migration version used with `force`

No explicit `DB_*` environment variables are required; Viper provides defaults unless overridden.

## Migration Notes

- Initial migrations enable required PostgreSQL extensions.
- Tables use `timestamptz` and soft-delete columns (`deleted_at`) where supported by the models.
- Keep application models and migrations synchronized to avoid runtime and schema issues.
- Organization foreign keys isolate tenant-owned construction data.
