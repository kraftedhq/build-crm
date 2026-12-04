import { Outlet, createFileRoute, useLocation } from "@tanstack/react-router";
import { PersonnelPage } from "@/features/personnel/personnel";

function PersonnelRouteLayout() {
  const { pathname } = useLocation();

  return pathname === "/dashboard/personnel" || pathname === "/dashboard/personnel/" ? <PersonnelPage /> : <Outlet />;
}

export const Route = createFileRoute("/dashboard/personnel")({ component: PersonnelRouteLayout });
