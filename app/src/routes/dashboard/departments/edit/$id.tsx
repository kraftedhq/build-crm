import { createFileRoute } from "@tanstack/react-router";
import { DepartmentEditPage } from "@/features/departments/departments-form";

export const Route = createFileRoute("/dashboard/departments/edit/$id")({ component: DepartmentEditPage });
