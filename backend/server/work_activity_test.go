package server

import (
	"context"
	"net/http/httptest"
	"testing"

	"github.com/google/uuid"
	"github.com/kraftedhq/build-crm/crm"
	crm_mocks "github.com/kraftedhq/build-crm/crm/mocks"
	"go.uber.org/mock/gomock"
	"go.uber.org/zap"
)

func TestWorkActivityBoardGroupsActivitiesByStage(t *testing.T) {
	controller := gomock.NewController(t)
	activityRepo := crm_mocks.NewMockWorkActivityRepository(controller)
	columnRepo := crm_mocks.NewMockWorkActivityColumnRepository(controller)

	columns := make([]*crm.WorkActivityColumn, 0, len(defaultWorkActivityColumns))
	for position, defaultColumn := range defaultWorkActivityColumns {
		columns = append(columns, &crm.WorkActivityColumn{
			ID:       uuid.New(),
			Name:     defaultColumn.name,
			Stage:    defaultColumn.stage,
			Position: position,
		})
	}

	activity := &crm.WorkActivity{
		ID:    uuid.New(),
		Title: "Pour foundation",
		Stage: crm.WorkActivityStageINPROGRESS,
	}

	columnRepo.EXPECT().ListAll(gomock.Any()).Return(columns, int64(len(columns)), nil)
	activityRepo.EXPECT().ListAll(gomock.Any()).Return([]*crm.WorkActivity{activity}, int64(1), nil)

	handler := &workActivityHandler{repo: activityRepo, columnRepo: columnRepo}
	response, status := handler.getBoard(
		context.Background(),
		nil,
		zap.NewNop(),
		httptest.NewRecorder(),
		httptest.NewRequest("GET", "/v1/work-activities/board", nil),
	)

	if status != StatusSuccess {
		t.Fatalf("expected successful status, got %v", status)
	}

	board, ok := response.(workActivityBoardResponse)
	if !ok {
		t.Fatalf("expected workActivityBoardResponse, got %T", response)
	}

	if len(board.Data) != len(defaultWorkActivityColumns) {
		t.Fatalf("expected %d columns, got %d", len(defaultWorkActivityColumns), len(board.Data))
	}

	for _, column := range board.Data {
		if column.Stage != crm.WorkActivityStageINPROGRESS {
			continue
		}

		if len(column.Activities) != 1 || column.Activities[0].Number != activity.ID.String() {
			t.Fatalf("expected activity in in-progress column, got %#v", column.Activities)
		}

		return
	}

	t.Fatal("in-progress column not found")
}
