import { Outlet, createFileRoute, useLocation } from "@tanstack/react-router";
import { ProjectAllocationsPage } from "@/features/inventory/project-allocations";

function ProjectAllocationRouteLayout() {
  const { pathname } = useLocation();

  return pathname === "/dashboard/inventory/project-allocation" ||
    pathname === "/dashboard/inventory/project-allocation/" ? (
    <ProjectAllocationsPage />
  ) : (
    <Outlet />
  );
}

export const Route = createFileRoute("/dashboard/inventory/project-allocation")({
  component: ProjectAllocationRouteLayout
});
