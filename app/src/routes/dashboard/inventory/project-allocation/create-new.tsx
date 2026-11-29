import { createFileRoute } from "@tanstack/react-router";
import { ProjectAllocationFormPage } from "@/features/inventory/project-allocations";

export const Route = createFileRoute("/dashboard/inventory/project-allocation/create-new")({
  component: ProjectAllocationFormPage
});
