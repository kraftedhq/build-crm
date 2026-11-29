import { createFileRoute } from "@tanstack/react-router";
import { WorkActivityEditPage } from "@/features/work-activities/work-activities";

export const Route = createFileRoute("/dashboard/work-activities/edit/$number")({ component: WorkActivityEditPage });
