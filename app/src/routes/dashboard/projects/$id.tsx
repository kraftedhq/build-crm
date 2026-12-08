import { createFileRoute } from "@tanstack/react-router";
import { ProjectDetailsRoutePage } from "@/features/projects/project-details";

export const Route = createFileRoute("/dashboard/projects/$id")({ component: ProjectDetailsRoutePage });
