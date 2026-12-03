import { Outlet, createFileRoute, useLocation } from "@tanstack/react-router";
import { SubcontractsPage } from "@/features/subcontracts/subcontracts";

function SubcontractsRouteLayout() {
  const { pathname } = useLocation();
  return pathname === "/dashboard/subcontracts" || pathname === "/dashboard/subcontracts/" ? (
    <SubcontractsPage />
  ) : (
    <Outlet />
  );
}

export const Route = createFileRoute("/dashboard/subcontracts")({ component: SubcontractsRouteLayout });
