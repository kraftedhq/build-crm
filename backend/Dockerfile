FROM golang:1.25-alpine AS build

WORKDIR /src

COPY go.mod go.sum ./
RUN go mod download

COPY . .

ARG VERSION=dev
ARG COMMIT=none

RUN CGO_ENABLED=0 GOOS=linux go build \
    -ldflags="-X main.Version=${VERSION} -X main.Commit=${COMMIT}" \
    -o /out/crm ./cmd

FROM gcr.io/distroless/static-debian12:nonroot AS runtime

WORKDIR /app

COPY --from=build /out/crm /app/crm
COPY --from=build /src/templates /app/templates

ENV TZ=UTC

EXPOSE 8080

USER nonroot:nonroot

ENTRYPOINT ["/app/crm"]
CMD ["http"]
