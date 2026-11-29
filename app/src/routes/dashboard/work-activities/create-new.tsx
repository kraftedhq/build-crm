import { createFileRoute } from "@tanstack/react-router";
import { WorkActivityFormPage } from "@/features/work-activities/work-activities";

export const Route = createFileRoute("/dashboard/work-activities/create-new")({
  component: () => <WorkActivityFormPage />
});
