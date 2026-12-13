package server

import (
	"context"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/google/uuid"
	"github.com/kraftedhq/build-crm/crm"
	crm_mocks "github.com/kraftedhq/build-crm/crm/mocks"
	"go.uber.org/mock/gomock"
	"go.uber.org/zap"
)

func TestPersonnelCreatePersistsValidatedPayload(t *testing.T) {
	controller := gomock.NewController(t)
	repo := crm_mocks.NewMockPersonnelRepository(controller)
	created := &crm.Personnel{
		ID:       uuid.New(),
		Name:     "Ada Lovelace",
		Email:    "ada@example.com",
		JobTitle: "Analyst",
		Status:   crm.PersonnelStatus("ACTIVE"),
	}

	repo.EXPECT().Create(gomock.Any(), gomock.Any()).DoAndReturn(
		func(_ context.Context, personnel *crm.Personnel) (*crm.Personnel, error) {
			if personnel.Name != created.Name || personnel.Email != created.Email {
				t.Errorf("unexpected personnel passed to repository: %#v", personnel)
			}

			if personnel.JobTitle != created.JobTitle {
				t.Errorf("expected job title %q, got %q", created.JobTitle, personnel.JobTitle)
			}

			if personnel.Status != created.Status {
				t.Errorf("expected status %q, got %q", created.Status, personnel.Status)
			}

			return created, nil
		},
	)

	request := httptest.NewRequest(
		"POST",
		"/v1/personnel/",
		strings.NewReader(`{
  "name": "Ada Lovelace",
  "email": "ada@example.com",
	"job_title": "Analyst",
  "status": "ACTIVE"
}`),
	)
	request.Header.Set("Content-Type", "application/json")

	response, status := (&personnelHandler{repo: repo}).create(
		request.Context(), nil, zap.NewNop(), httptest.NewRecorder(), request,
	)
	if status != StatusSuccess {
		t.Fatalf("expected successful status, got %v", status)
	}

	result, ok := response.(personnelResponse)
	if !ok {
		t.Fatalf("expected personnelResponse, got %T", response)
	}

	if result.Personnel.ID != created.ID || result.Personnel.Name != created.Name {
		t.Fatalf("unexpected created personnel response: %#v", result.Personnel)
	}
}
