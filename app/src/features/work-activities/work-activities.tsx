import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { format, parseISO } from "date-fns";
import { Columns3, Eye, List, Pencil, Plus, Trash2 } from "lucide-react";
import { useConfirmDialog } from "@/components/confirm-dialog";
import { FeatureLayout } from "@/components/layouts/feature-layout";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { WorkActivitiesBoard } from "@/features/work-activities/work-activities-board";
import useGetRequest from "@/hooks/use-get-request";
import { notifyError, notifySuccess } from "@/lib/utils";
import { deleteApi } from "@/services/api-service";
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

export function WorkActivitiesPage() {
  const confirmDialog = useConfirmDialog();
  const [view, setView] = useState<"board" | "list">("board");
  const { data, isLoading, isError } = useGetRequest<WorkActivity[]>("work-activities", "work-activities", {
    queryKey: "work_activities"
  });
  const queryClient = useQueryClient();
  const deleteActivity = useMutation({
    mutationFn: (id: string) => deleteApi(`work-activities/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["work-activities"] })
  });
  const activities = data?.data ?? [];

  async function removeActivity(activity: WorkActivity) {
    if (
      !(await confirmDialog({
        title: "Delete work activity",
        description: `Delete work activity "${activity.title}"?`
      }))
    )
      return;
    try {
      await deleteActivity.mutateAsync(activity.id);
      notifySuccess("Work activity deleted");
    } catch {
      notifyError("Work activity could not be deleted");
    }
  }

  return (
    <FeatureLayout
      icon="activities"
      title="Work Activities"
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
          <Button asChild>
            <Link to="/dashboard/work-activities/create-new">
              <Plus aria-hidden="true" />
              Add activity
            </Link>
          </Button>
        </>
      }>
      <div className="bg-background overflow-hidden">
        {view === "board" ? (
          <WorkActivitiesBoard />
        ) : (
          <DataTable
            data={activities}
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
              },

              {
                header: <span className="block text-right">Actions</span>,
                className: "text-right",
                cell: (activity) => (
                  <div className="flex justify-end gap-1">
                    <Button asChild size="icon-sm" variant="ghost" aria-label={`View ${activity.title}`}>
                      <Link to="/dashboard/work-activities/$id" params={{ id: activity.id }}>
                        <Eye aria-hidden="true" />
                      </Link>
                    </Button>
                    <Button asChild size="icon-sm" variant="ghost" aria-label={`Edit ${activity.title}`}>
                      <Link to="/dashboard/work-activities/edit/$id" params={{ id: activity.id }}>
                        <Pencil aria-hidden="true" />
                      </Link>
                    </Button>
                    <Button
                      size="icon-sm"
                      variant="ghost"
                      aria-label={`Delete ${activity.title}`}
                      disabled={deleteActivity.isPending}
                      onClick={() => removeActivity(activity)}>
                      <Trash2 aria-hidden="true" />
                    </Button>
                  </div>
                )
              }
            ]}
          />
        )}
      </div>
      <p className="text-muted-foreground text-sm">{data?.total ?? activities.length} activities</p>
    </FeatureLayout>
  );
}
