SHELL := /bin/sh

NAME ?=
VERSION ?=
GOLANGCI_LINT ?= golangci-lint

.PHONY: tidy lint lint-fix format generate generate-all generate-mocks migrate-create env migrate-down-one migrate-down migrate migrate-force run-http test config-generate test-all seed build

help:
	@printf 'Available targets:\n'
	@printf '  tidy, format, lint, lint-fix, generate-all, generate-mocks, migrate-create NAME=<name>, env\n'
	@printf '  migrate-down-one, migrate, migrate-force VERSION=<n>, run-http, build\n'

tidy:
	go mod tidy

format:
	go fmt ./...
	
lint:
	@command -v $(GOLANGCI_LINT) >/dev/null 2>&1 || (echo 'golangci-lint is not installed. Install it from https://golangci-lint.run/docs/welcome/install/' >&2; exit 1)
	$(GOLANGCI_LINT) run ./...

lint-fix:
	@command -v $(GOLANGCI_LINT) >/dev/null 2>&1 || (echo 'golangci-lint is not installed. Install it from https://golangci-lint.run/docs/welcome/install/' >&2; exit 1)
	$(GOLANGCI_LINT) run --fix ./...

generate:
	go generate ./...

migrate-create:
	@test -n "$(NAME)" || (echo 'NAME is required, for example: make migrate-create NAME=add_new_table' >&2; exit 1)
	migrate create -ext sql -dir ./internal/datastore/postgres/migrations $(NAME)

env:
	infisical export --env=dev > .env

migrate-down-one migrate-down:
	migrate -path ./internal/datastore/postgres/migrations/ -database "postgres://postgres:password@localhost:5432/crm?sslmode=disable" down 1

migrate:
	migrate -path ./internal/datastore/postgres/migrations/ -database "postgres://postgres:password@localhost:5432/crm?sslmode=disable" up

migrate-force:
	@test -n "$(VERSION)" || (echo 'VERSION is required, for example: make migrate-force VERSION=2' >&2; exit 1)
	migrate -path ./internal/datastore/postgres/migrations/ -database "postgres://postgres:password@localhost:5432/crm?sslmode=disable" force $(VERSION)

run-http:
	air

test:
	go test -v ./...

config-generate:
	go run cmd/main.go export-config

test-all:
	go test -v -tags integration ./...

build:
	go build ./...
