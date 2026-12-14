import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { format, parseISO } from "date-fns";
import { Columns3, List, Plus } from "lucide-react";
import { useConfirmDialog } from "@/components/confirm-dialog";
import { DataPagination } from "@/components/data-pagination";
import { EntityPageActions, EntitySelectionActions } from "@/components/entity-list-actions";
import { FeatureLayout } from "@/components/layouts/feature-layout";
import { StatusFilter } from "@/components/status-filter";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { WorkActivitiesBoard } from "@/features/work-activities/work-activities-board";
import useGetRequest from "@/hooks/use-get-request";
import { notifyError, notifySuccess } from "@/lib/utils";
import { deleteApi, patchApi } from "@/services/api-service";
import type { WorkActivity, WorkActivityStage } from "@/types";

const stages: Array<{ value: WorkActivityStage; label: string }> = [
  { value: "PLANNED", label: "PLANNED" },
  { value: "IN_PROGRESS", label: "IN PROGRESS" },
  { value: "DONE", label: "DONE" },
  { value: "ON_HOLD", label: "ON HOLD" }
];

const stageLabel = Object.fromEntries(stages.map(({ value, label }) => [value, label])) as Record<
  WorkActivityStage,
  string
>;

const workActivityStatusOptions = [
  { value: "ALL", label: "All Work Activities" },
  ...stages.map((stage) => ({ value: stage.value, label: stage.label }))
];

const PAGE_SIZE = 20;

export function WorkActivitiesPage() {
  const [view, setView] = useState<"board" | "list">("board");
  const [stage, setStage] = useState("ALL");
  const [page, setPage] = useState(1);
  const queryClient = useQueryClient();
  const confirmDialog = useConfirmDialog();
  const { data, isLoading, isError } = useGetRequest<WorkActivity[]>("work-activities", "work-activities", {
    queryKey: "work_activities"
  });
  const activities = (data?.data ?? []).filter((activity) => stage === "ALL" || activity.stage === stage);
  const visibleActivities = activities.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const moveActivities = useMutation({
    mutationFn: async ({ items, targetStage }: { items: WorkActivity[]; targetStage: WorkActivityStage }) => {
      let targetPosition = (data?.data ?? []).filter((activity) => activity.stage === targetStage).length;
      for (const activity of items) {
        if (activity.stage === targetStage) continue;
        await patchApi(`work-activities/board/${activity.id}/move`, {
          stage: targetStage,
          position: targetPosition
        });
        targetPosition += 1;
      }
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["work-activities"] });
      await queryClient.invalidateQueries({ queryKey: ["work-activities-board"] });
    }
  });

  function exportActivities(rows: WorkActivity[], filename: string) {
    const escape = (value: unknown) => `"${String(value ?? "").replaceAll('"', '""')}"`;
    const csv = [
      ["Number", "Activity", "Stage", "Project", "Assigned person", "Created"],
      ...rows.map((activity) => [
        activity.number ?? "",
        activity.title,
        stageLabel[activity.stage] ?? activity.stage,
        activity.project_name ?? "",
        activity.assigned_person_name ?? "",
        activity.created_at
      ])
    ]
      .map((row) => row.map(escape).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  }

  async function moveSelectedActivities(
    items: WorkActivity[],
    targetStage: WorkActivityStage,
    clearSelection: () => void
  ) {
    try {
      await moveActivities.mutateAsync({ items, targetStage });
      notifySuccess(
        `${items.length} activit${items.length === 1 ? "y" : "ies"} moved to ${stageLabel[targetStage].toLowerCase()}`
      );
      clearSelection();
    } catch {
      notifyError("Selected work activities could not be moved");
    }
  }

  async function deleteSelectedActivities(items: WorkActivity[], clearSelection: () => void) {
    if (
      !(await confirmDialog({
        title: "Delete work activities",
        description: `Delete ${items.length} selected work activit${items.length === 1 ? "y" : "ies"}? This action cannot be undone.`
      }))
    )
      return;

    try {
      await Promise.all(items.map((activity) => deleteApi(`work-activities/${activity.id}`)));
      await queryClient.invalidateQueries({ queryKey: ["work-activities"] });
      await queryClient.invalidateQueries({ queryKey: ["work-activities-board"] });
      notifySuccess(`${items.length} work activit${items.length === 1 ? "y" : "ies"} deleted`);
      clearSelection();
    } catch {
      notifyError("Selected work activities could not be deleted");
    }
  }

  return (
    <FeatureLayout
      icon="activities"
      title={
        <StatusFilter
          value={stage}
          options={workActivityStatusOptions}
          ariaLabel="Filter work activities by stage"
          onValueChange={(value) => {
            setStage(value);
            setPage(1);
          }}
        />
      }
      description="Move project work through each stage."
      action={
        <>
          <div className="inline-flex rounded-md border border-gray-300 p-0.5" aria-label="Work activity view">
            <Button size="sm" variant={view === "board" ? "secondary" : "ghost"} onClick={() => setView("board")}>
              <Columns3 aria-hidden="true" />
              Board
            </Button>
            <Button size="sm" variant={view === "list" ? "secondary" : "ghost"} onClick={() => setView("list")}>
              <List aria-hidden="true" />
              List
            </Button>
          </div>
          <EntityPageActions
            createAction={
              <Button asChild>
                <Link to="/dashboard/work-activities/create-new">
                  <Plus aria-hidden="true" />
                  Add activity
                </Link>
              </Button>
            }
            onExportAll={() => exportActivities(activities, "work-activities.csv")}
            onRefresh={() => {
              void queryClient.invalidateQueries({ queryKey: ["work-activities"] });
              void queryClient.invalidateQueries({ queryKey: ["work-activities-board"] });
              notifySuccess("Work activity list refreshed");
            }}
          />
        </>
      }>
      <div className="bg-background overflow-hidden">
        {view === "board" ? (
          <WorkActivitiesBoard />
        ) : (
          <DataTable
            data={visibleActivities}
            isLoading={isLoading}
            isError={isError}
            loadingMessage="Loading work activities..."
            errorMessage="Could not load work activities."
            emptyMessage="No work activities. Create an activity to assign people and tools."
            columns={[
              { header: "Number", accessor: "number", cell: (activity) => activity.number || "—" },
              {
                header: "Activity",
                accessor: "title",
                cell: (activity) => (
                  <Link
                    to="/dashboard/work-activities/$id"
                    params={{ id: activity.id }}
                    className="text-foreground hover:text-primary font-medium">
                    {activity.title}
                  </Link>
                )
              },
              {
                header: "Stage",
                accessor: "stage",
                cell: (activity) => stageLabel[activity.stage] || activity.stage
              },
              {
                header: "Project",
                accessor: "project_name",
                cell: (activity) => activity.project_name || "No project specified"
              },
              {
                header: "Assigned person",
                accessor: "assigned_person_name",
                cell: (activity) => activity.assigned_person_name || "Unassigned"
              },
              {
                header: "Created At",
                accessor: "created_at",
                cell: (activity) => format(parseISO(activity.created_at), "MMM d, yyyy")
              }
            ]}
            selectable
            selectionActions={(selectedRows, clearSelection) => (
              <EntitySelectionActions
                selectedRows={selectedRows}
                clearSelection={clearSelection}
                onExport={(rows) => exportActivities(rows, "selected-work-activities.csv")}
                onDelete={(rows) => void deleteSelectedActivities(rows, clearSelection)}>
                {stages.map((option) => (
                  <Button
                    key={option.value}
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={moveActivities.isPending}
                    onClick={() => void moveSelectedActivities(selectedRows, option.value, clearSelection)}>
                    Move to {option.label.toLowerCase()}
                  </Button>
                ))}
              </EntitySelectionActions>
            )}
          />
        )}
      </div>
      {view === "list" ? (
        <DataPagination
          page={page}
          pageSize={PAGE_SIZE}
          totalCount={activities.length}
          itemLabel="activities"
          disabled={isLoading}
          onPageChange={setPage}
        />
      ) : null}
    </FeatureLayout>
  );
}
