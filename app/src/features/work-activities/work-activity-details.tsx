import { Link, useParams } from "@tanstack/react-router";
import { Pencil } from "lucide-react";
import { FeatureLayout } from "@/components/layouts/feature-layout";
import { Button } from "@/components/ui/button";
import useGetRequest from "@/hooks/use-get-request";
import { formatCurrency, formatTimestamp } from "@/lib/utils";
import type { WorkActivity, WorkActivityStage } from "@/types";

const stageLabels: Record<WorkActivityStage, string> = {
  PLANNED: "PLANNED",
  IN_PROGRESS: "IN PROGRESS",
  DONE: "DONE",
  ON_HOLD: "ON HOLD"
};

const formatDate = (date?: string | null) => (date ? new Date(date).toLocaleDateString() : "—");

export function WorkActivityDetailsPage({ id }: { id: string }) {
  const { data, isLoading, isError } = useGetRequest<WorkActivity>(`work-activities/${id}`, `work-activity-${id}`, {
    id,
    queryKey: "work_activity"
  });
  const activity = data?.data;

  if (isLoading) return <p className="text-muted-foreground text-sm">Loading work activity...</p>;
  if (isError || !activity) return <p className="text-destructive text-sm">Could not load this work activity.</p>;

  const details = [
    ["Activity number", activity.number || "—"],
    ["Stage", stageLabels[activity.stage] || activity.stage],
    ["Project", activity.project_name || "—"],
    ["Customer", activity.customer_name || "—"],
    ["Assigned person", activity.assigned_person_name || activity.assigned_person || "—"],
    ["In charge", activity.in_charge_name || activity.in_charge || "—"],
    ["Estimate", formatCurrency(activity.estimate || 0)],
    ["Start date", formatDate(activity.start_date)],
    ["Estimated completion", formatDate(activity.estimated_completion_date)],
    ["Address", activity.address || "—"],
    ["People involved", activity.people_involved || "—"],
    ["Created", formatTimestamp(activity.created_at)]
  ];

  return (
    <FeatureLayout
      icon="activities"
      title={activity.title}
      description="Work activity details"
      action={
        <Button asChild variant="outline">
          <Link to="/dashboard/work-activities/edit/$id" params={{ id }}>
            <Pencil aria-hidden="true" />
            Edit activity
          </Link>
        </Button>
      }>
      <dl className="grid gap-x-8 gap-y-5 border-t py-5 sm:grid-cols-2 lg:grid-cols-3">
        {details.map(([label, value]) => (
          <div key={label}>
            <dt className="text-muted-foreground text-sm">{label}</dt>
            <dd className="mt-1 text-sm font-medium wrap-break-word">{value}</dd>
          </div>
        ))}
      </dl>

      {activity.description && (
        <section className="space-y-2 border-t py-5">
          <h2 className="text-base font-semibold">Description</h2>
          <p className="text-muted-foreground text-sm whitespace-pre-wrap">{activity.description}</p>
        </section>
      )}
      {activity.tools_needed && (
        <section className="space-y-2 border-t py-5">
          <h2 className="text-base font-semibold">Tools needed</h2>
          <p className="text-muted-foreground text-sm whitespace-pre-wrap">{activity.tools_needed}</p>
        </section>
      )}
      {activity.notes && (
        <section className="space-y-2 border-t py-5">
          <h2 className="text-base font-semibold">Notes</h2>
          <p className="text-muted-foreground text-sm whitespace-pre-wrap">{activity.notes}</p>
        </section>
      )}
    </FeatureLayout>
  );
}

export function WorkActivityDetailsRoutePage() {
  const { id } = useParams({ from: "/dashboard/work-activities/$id" });
  return <WorkActivityDetailsPage id={id} />;
}
