import { createFileRoute } from "@tanstack/react-router";
import { WorkActivityDetailsRoutePage } from "@/features/work-activities/work-activity-details";

export const Route = createFileRoute("/dashboard/work-activities/$id")({
  component: WorkActivityDetailsRoutePage
});
