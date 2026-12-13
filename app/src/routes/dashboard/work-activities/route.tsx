import { Outlet, createFileRoute, useLocation } from "@tanstack/react-router";
import { WorkActivitiesPage } from "@/features/work-activities/work-activities";

function WorkActivitiesRouteLayout() {
  const { pathname } = useLocation();
  return pathname === "/dashboard/work-activities" || pathname === "/dashboard/work-activities/" ? (
    <WorkActivitiesPage />
  ) : (
    <Outlet />
  );
}

export const Route = createFileRoute("/dashboard/work-activities")({ component: WorkActivitiesRouteLayout });
