import { Outlet, createFileRoute, useLocation } from "@tanstack/react-router";
import { ContractsPage } from "@/features/contracts/contracts";

function ContractsRouteLayout() {
  const { pathname } = useLocation();
  return pathname === "/dashboard/contracts" || pathname === "/dashboard/contracts/" ? <ContractsPage /> : <Outlet />;
}

export const Route = createFileRoute("/dashboard/contracts")({ component: ContractsRouteLayout });
