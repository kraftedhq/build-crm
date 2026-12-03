import { Outlet, createFileRoute, useLocation } from "@tanstack/react-router";
import { RequisitionsPage } from "@/features/requisitions/requisitions";

function RequisitionsRouteLayout() {
  const { pathname } = useLocation();
  return pathname === "/dashboard/requisitions" || pathname === "/dashboard/requisitions/" ? (
    <RequisitionsPage />
  ) : (
    <Outlet />
  );
}

export const Route = createFileRoute("/dashboard/requisitions")({ component: RequisitionsRouteLayout });
