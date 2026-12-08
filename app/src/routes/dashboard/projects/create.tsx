import { createFileRoute } from "@tanstack/react-router";
import { ProjectFormPage } from "@/features/projects/project-form";

export const Route = createFileRoute("/dashboard/projects/create")({ component: ProjectFormPage });
