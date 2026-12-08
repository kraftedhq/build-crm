import { Outlet, createFileRoute, useLocation } from "@tanstack/react-router";
import { ProjectsPage } from "@/features/projects/projects";

function ProjectsRouteLayout() {
  const { pathname } = useLocation();
  return pathname === "/dashboard/projects" || pathname === "/dashboard/projects/" ? <ProjectsPage /> : <Outlet />;
}

export const Route = createFileRoute("/dashboard/projects")({ component: ProjectsRouteLayout });
