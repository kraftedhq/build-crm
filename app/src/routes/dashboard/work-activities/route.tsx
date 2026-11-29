import { createFileRoute } from "@tanstack/react-router";
import { WorkActivitiesPage } from "@/features/work-activities/work-activities";

export const Route = createFileRoute("/dashboard/work-activities")({ component: WorkActivitiesPage });
