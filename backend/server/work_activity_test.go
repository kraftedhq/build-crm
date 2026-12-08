package server

import (
	"context"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/go-chi/chi/v5"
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
		ID:     uuid.New(),
		Title:  "Pour foundation",
		Number: "ERP-1",
		Stage:  crm.WorkActivityStageINPROGRESS,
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

		if len(column.Activities) != 1 || column.Activities[0].Number != activity.Number {
			t.Fatalf("expected activity in in-progress column, got %#v", column.Activities)
		}

		return
	}

	t.Fatal("in-progress column not found")
}

func TestWorkActivityMoveReordersTargetColumn(t *testing.T) {
	controller := gomock.NewController(t)
	activityRepo := crm_mocks.NewMockWorkActivityRepository(controller)
	activityID := uuid.New()
	otherID := uuid.New()
	activity := &crm.WorkActivity{ID: activityID, Title: "Pour foundation", Stage: crm.WorkActivityStagePLANNED}
	other := &crm.WorkActivity{ID: otherID, Title: "Frame walls", Stage: crm.WorkActivityStageINPROGRESS}

	activityRepo.EXPECT().List(gomock.Any(), activityID).Return(activity, nil)
	activityRepo.EXPECT().ListAll(gomock.Any()).Return([]*crm.WorkActivity{activity, other}, int64(2), nil)
	activityRepo.EXPECT().Update(gomock.Any(), gomock.Any()).DoAndReturn(
		func(_ context.Context, updated *crm.WorkActivity) (*crm.WorkActivity, error) {
			if updated.ID != activityID || updated.Stage != crm.WorkActivityStageINPROGRESS || updated.Position != 0 {
				t.Errorf("unexpected moved activity: %#v", updated)
			}

			return updated, nil
		},
	)
	activityRepo.EXPECT().Update(gomock.Any(), gomock.Any()).DoAndReturn(
		func(_ context.Context, updated *crm.WorkActivity) (*crm.WorkActivity, error) {
			if updated.ID != otherID || updated.Stage != crm.WorkActivityStageINPROGRESS || updated.Position != 1 {
				t.Errorf("unexpected reordered activity: %#v", updated)
			}

			return updated, nil
		},
	)

	handler := &workActivityHandler{repo: activityRepo}
	request := httptest.NewRequest(
		"PATCH",
		"/v1/work-activities/board/"+activityID.String()+"/move",
		strings.NewReader(`{"stage":"IN_PROGRESS","position":0}`),
	)
	request.Header.Set("Content-Type", "application/json")

	routeContext := chi.NewRouteContext()
	routeContext.URLParams.Add("reference", activityID.String())
	request = request.WithContext(context.WithValue(request.Context(), chi.RouteCtxKey, routeContext))

	response, status := handler.move(context.Background(), nil, zap.NewNop(), httptest.NewRecorder(), request)
	if status != StatusSuccess {
		t.Fatalf("expected successful status, got %v", status)
	}

	if moved, ok := response.(workActivityResponse); !ok ||
		moved.WorkActivity.Stage != crm.WorkActivityStageINPROGRESS {
		t.Fatalf("expected moved work activity response, got %#v", response)
	}
}

func TestWorkActivityMoveValidatesRequest(t *testing.T) {
	tests := []struct {
		name string
		body string
	}{
		{name: "invalid stage", body: `{"stage":"UNKNOWN","position":0}`},
		{name: "negative position", body: `{"stage":"PLANNED","position":-1}`},
		{name: "missing position", body: `{"stage":"PLANNED"}`},
	}

	for _, test := range tests {
		t.Run(test.name, func(t *testing.T) {
			activityRepo := crm_mocks.NewMockWorkActivityRepository(gomock.NewController(t))
			handler := &workActivityHandler{repo: activityRepo}
			activityID := uuid.New()
			request := httptest.NewRequest(
				"PATCH",
				"/v1/work-activities/board/"+activityID.String()+"/move",
				strings.NewReader(test.body),
			)
			request.Header.Set("Content-Type", "application/json")

			routeContext := chi.NewRouteContext()
			routeContext.URLParams.Add("reference", activityID.String())
			request = request.WithContext(context.WithValue(request.Context(), chi.RouteCtxKey, routeContext))

			_, status := handler.move(context.Background(), nil, zap.NewNop(), httptest.NewRecorder(), request)
			if status != StatusFailed {
				t.Fatalf("expected failed status for invalid move request, got %v", status)
			}
		})
	}
}

func TestWorkActivityMoveRejectsPositionOutsideTargetColumn(t *testing.T) {
	activityRepo := crm_mocks.NewMockWorkActivityRepository(gomock.NewController(t))
	activityID := uuid.New()
	activity := &crm.WorkActivity{ID: activityID, Title: "Pour foundation", Stage: crm.WorkActivityStagePLANNED}
	activityRepo.EXPECT().List(gomock.Any(), activityID).Return(activity, nil)
	activityRepo.EXPECT().ListAll(gomock.Any()).Return([]*crm.WorkActivity{activity}, int64(1), nil)

	handler := &workActivityHandler{repo: activityRepo}
	request := httptest.NewRequest(
		"PATCH",
		"/v1/work-activities/board/"+activityID.String()+"/move",
		strings.NewReader(`{"stage":"IN_PROGRESS","position":1}`),
	)
	request.Header.Set("Content-Type", "application/json")

	routeContext := chi.NewRouteContext()
	routeContext.URLParams.Add("reference", activityID.String())
	request = request.WithContext(context.WithValue(request.Context(), chi.RouteCtxKey, routeContext))

	response, status := handler.move(context.Background(), nil, zap.NewNop(), httptest.NewRecorder(), request)
	if status != StatusFailed {
		t.Fatalf("expected failed status for position outside target column, got %v", status)
	}

	if apiStatus, ok := response.(APIStatus); !ok || apiStatus.Message != "position is outside the target column" {
		t.Fatalf("expected position validation error, got %#v", response)
	}
}

func TestWorkActivityReorderColumns(t *testing.T) {
	controller := gomock.NewController(t)
	columnRepo := crm_mocks.NewMockWorkActivityColumnRepository(controller)

	planned := &crm.WorkActivityColumn{
		ID:       uuid.New(),
		Name:     "Planned",
		Stage:    crm.WorkActivityStagePLANNED,
		Position: 0,
	}
	done := &crm.WorkActivityColumn{ID: uuid.New(), Name: "Done", Stage: crm.WorkActivityStageDONE, Position: 2}
	inProgress := &crm.WorkActivityColumn{
		ID:       uuid.New(),
		Name:     "In progress",
		Stage:    crm.WorkActivityStageINPROGRESS,
		Position: 1,
	}
	onHold := &crm.WorkActivityColumn{ID: uuid.New(), Name: "On hold", Stage: crm.WorkActivityStageONHOLD, Position: 3}

	columns := []*crm.WorkActivityColumn{planned, inProgress, done, onHold}
	columnRepo.EXPECT().ListAll(gomock.Any()).Return(columns, int64(len(columns)), nil)
	columnRepo.EXPECT().Update(gomock.Any(), gomock.Any()).Times(4).DoAndReturn(
		func(_ context.Context, column *crm.WorkActivityColumn) (*crm.WorkActivityColumn, error) {
			return column, nil
		},
	)

	handler := &workActivityHandler{columnRepo: columnRepo}
	body := `{"column_numbers":["` + done.ID.String() + `","` + planned.ID.String() + `","` + inProgress.ID.String() + `","` + onHold.ID.String() + `"]}`
	request := httptest.NewRequest("PATCH", "/v1/work-activities/board/columns/reorder", strings.NewReader(body))
	request.Header.Set("Content-Type", "application/json")

	response, status := handler.reorderColumns(context.Background(), nil, zap.NewNop(), httptest.NewRecorder(), request)
	if status != StatusSuccess {
		t.Fatalf("expected successful status, got %v: %#v", status, response)
	}

	if done.Position != 0 || planned.Position != 1 || inProgress.Position != 2 || onHold.Position != 3 {
		t.Fatalf(
			"unexpected reordered positions: done=%d planned=%d inProgress=%d onHold=%d",
			done.Position,
			planned.Position,
			inProgress.Position,
			onHold.Position,
		)
	}
}
