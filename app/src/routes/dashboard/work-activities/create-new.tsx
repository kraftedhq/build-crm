import { createFileRoute } from "@tanstack/react-router";
import { WorkActivityFormPage } from "@/features/work-activities/work-activity-form";

export const Route = createFileRoute("/dashboard/work-activities/create-new")({
  component: () => <WorkActivityFormPage />
});
