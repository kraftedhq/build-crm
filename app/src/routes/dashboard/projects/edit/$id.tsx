import { createFileRoute } from "@tanstack/react-router";
import { ProjectEditPage } from "@/features/projects/project-form";

export const Route = createFileRoute("/dashboard/projects/edit/$id")({ component: ProjectEditPage });
