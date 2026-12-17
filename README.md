# Build CRM

An ERP system for construction-related businesses that manages projects, contracts, work activities, procurement, inventory, customers, quotations, material prices, personnel, payroll, and departments.

## Demo

### Video

<video src="./video.mp4" controls width="100%"></video>

[Download or watch `video.mp4`](./video.mp4)

### Screenshot

![Build CRM projects dashboard](./screenshot.png)

## Frontend

The frontend is built with:

- React
- TypeScript
- Vite
- TanStack Query for server-state fetching and mutations
- TanStack Router for application routing
- TanStack Table for tabular data
- React DnD for drag-and-drop interactions
- React Hook Form and Zod for forms and validation

## Prerequisites

- Go 1.26 or newer
- Node.js and npm
- PostgreSQL
- Redis
- Optional: Docker and Docker Compose
- Optional: Air for Go hot reload
- `golang-migrate` for database migrations

## Installation

```bash
git clone https://github.com/kraftedhq/build-crm.git
cd build-crm
```

## Backend configuration

The backend configuration is loaded through the config package:

- [`backend/config/config.go`](./backend/config/config.go) defines the configuration schema.
- [`backend/config/env.go`](./backend/config/env.go) loads `config.yaml`, applies defaults, and overrides values with `BUILDCRM_*` environment variables.
- [`backend/config/.env.example`](./backend/config/.env.example) shows the supported environment-variable names.

Viper looks for `config.yaml` or `config.yml` in:

1. `~/.config/config/`
2. The path passed to `InitializeConfig`
3. The current working directory

The application also sets environment variables using the `BUILDCRM_` prefix. Replace dots in a configuration key with underscores. For example:

```bash
BUILDCRM_DATABASE_POSTGRES_DSN=postgres://postgres:password@localhost:5432/construction?sslmode=disable
BUILDCRM_DATABASE_REDIS_DSN=redis://localhost:6379
BUILDCRM_HTTP_PORT=8080
BUILDCRM_FRONTEND_APP_URL=http://localhost:5173
```

Copy the environment template before starting locally:

```bash
cd backend
cp config/.env.example .env
set -a
source .env
set +a
```

Update the variables before starting the application. The backend does not load `.env` files automatically; the values must be exported in the shell or placed in `config.yaml`. Keep secrets, private keys, API keys, and other credentials out of Git.

## Start the backend

Start PostgreSQL and Redis, then create the application database:

```bash
createdb construction
```

Run database migrations:

```bash
cd backend
make migrate
```

The migration target currently uses `postgres://postgres:password@localhost:5432/crm`, so update `Makefile` or run the migration CLI directly if your database credentials or name differ.

Start the API from the backend directory:

```bash
cd backend
go mod download
go run ./cmd http
```

The API, Swagger, frontend, PostgreSQL, and Redis URLs are configured through [`backend/config/config.go`](./backend/config/config.go) and [`backend/config/env.go`](./backend/config/env.go). Defaults include:

- API: `http://localhost:8080`
- Swagger: `http://localhost:8081`
- Frontend: `http://localhost:5173`
- PostgreSQL: `postgres://postgres:password@localhost:5432/construction?sslmode=disable`
- Redis: `redis://localhost:6379`

For hot reload, install Air and run:

```bash
cd backend
make run-http
```

## Start the frontend

From the project root:

```bash
cd app
npm install
npm run dev
```

The app is available at `http://localhost:5173` by default. Set the backend URL in `app/.env`:

```bash
VITE_BASE_URL=http://localhost:8080
```

## Running the complete stack

The recommended local setup is to run PostgreSQL and Redis in Docker, run the backend from `backend/`, and run the frontend from `app/`. The current root `docker-compose.yml` references older `api/` and `web/` paths, so it must be updated to use `backend/` and `app/` before using Docker Compose.

## Useful commands

### Backend

```bash
cd backend
go test ./...
make migrate
make migrate-down-one
make migrate-create NAME=add_project_milestones
make build
```

### Frontend

```bash
cd app
npm run dev
npm run build
npm run lint
npm run test
```

## Contributing

See [`contributing.md`](./contributing.md) for development setup, validation instructions, commit conventions, and pull request guidelines.

## License

This project is licensed under the [MIT License](./LICENSE).
