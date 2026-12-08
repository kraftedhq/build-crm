import { createFileRoute } from "@tanstack/react-router";
import { DepartmentFormPage } from "@/features/departments/departments-form";

export const Route = createFileRoute("/dashboard/departments/create-new")({
  component: () => <DepartmentFormPage />
});
