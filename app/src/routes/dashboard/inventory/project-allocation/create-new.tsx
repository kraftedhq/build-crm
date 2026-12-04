import { createFileRoute } from "@tanstack/react-router";
import { ProjectAllocationForm } from "@/features/inventory/add-project-allocation";

export const Route = createFileRoute("/dashboard/inventory/project-allocation/create-new")({
  component: ProjectAllocationForm
});
