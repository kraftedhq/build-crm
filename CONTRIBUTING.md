# Contributing to Build CRM

Thank you for your interest in contributing to Build CRM. Contributions of all kinds are welcome, including bug reports, feature suggestions, documentation improvements, tests, and code changes.

## Development setup

### Prerequisites

- Go 1.26 or newer
- Node.js and npm
- PostgreSQL
- Redis
- `golang-migrate` for database migrations

### Backend

```bash
cd backend
go mod download
go run ./cmd http
```

Backend configuration is defined by `backend/config/config.go` and loaded by `backend/config/env.go`. Use `backend/config/.env.example` as a starting point and export `BUILDCRM_*` variables in your shell.

```bash
cd backend
cp config/.env.example .env
set -a
source .env
set +a
```

Run database migrations before starting the backend:

```bash
cd backend
make migrate
```

### Frontend

```bash
cd app
npm install
npm run dev
```

Set `VITE_BASE_URL` in `app/.env` to point at the backend API.

## Reporting issues

Before opening an issue:

1. Search existing issues to avoid duplicates.
2. Include clear reproduction steps.
3. Describe the expected and actual behavior.
4. Include relevant environment, browser, and configuration details while removing secrets.

## Making changes

1. Create a branch from the current default branch.
2. Keep changes focused and avoid unrelated edits.
3. Add or update tests when changing behavior.
4. Update documentation and configuration examples when needed.
5. Run the relevant checks before opening a pull request.

## Validation

Run backend checks:

```bash
cd backend
go test ./...
go fmt ./...
make build
```

Run frontend checks:

```bash
cd app
npm run lint
npm run test
npm run build
```

For larger changes, also run migrations and manually test the affected frontend and backend flows.

## Commit messages

Use concise Conventional Commit-style messages. This repository's commitlint configuration accepts:

- `build`
- `chore`
- `ci`
- `docs`
- `feat`
- `fix`
- `perf`
- `refactor`
- `revert`
- `style`
- `test`

Example:

```text
feat: add project allocation workflow
fix: validate payroll payment records
docs: improve local setup instructions
```

## Pull requests

Please include:

- A summary of the change
- The motivation or issue being addressed
- Screenshots or a short recording for UI changes
- Test and validation results
- Any migration or configuration steps required for review

## Code expectations

- Follow the existing Go and React/TypeScript project structure.
- Keep functions and components focused.
- Do not commit credentials, private keys, API keys, or local environment files.
- Prefer accessible and responsive UI implementations.
- Use clear names and add comments only where the intent is not obvious.

By contributing, you agree that your contributions will be licensed under the MIT License used by this project.
