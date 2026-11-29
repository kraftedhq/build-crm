import { createFileRoute } from "@tanstack/react-router";
import { ProjectAllocationsPage } from "@/features/inventory/project-allocations";

export const Route = createFileRoute("/dashboard/inventory/project-allocation")({ component: ProjectAllocationsPage });
