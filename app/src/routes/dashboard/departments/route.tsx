import { Outlet, createFileRoute, useLocation } from "@tanstack/react-router";
import { DepartmentsPage } from "@/features/departments/departments";

function DepartmentsRouteLayout() {
  const { pathname } = useLocation();

  return pathname === "/dashboard/departments" || pathname === "/dashboard/departments/" ? (
    <DepartmentsPage />
  ) : (
    <Outlet />
  );
}

export const Route = createFileRoute("/dashboard/departments")({ component: DepartmentsRouteLayout });
