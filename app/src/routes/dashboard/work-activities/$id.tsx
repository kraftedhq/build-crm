import { createFileRoute } from "@tanstack/react-router";
import { WorkActivityEditPage } from "@/features/work-activities/work-activity-form";

export const Route = createFileRoute("/dashboard/work-activities/$id")({ component: WorkActivityEditPage });
