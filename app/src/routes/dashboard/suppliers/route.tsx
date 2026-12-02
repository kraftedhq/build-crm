import { Outlet, createFileRoute, useLocation } from "@tanstack/react-router";
import { Suppliers } from "@/features/suppliers/suppliers";

function SuppliersRouteLayout() {
  const { pathname } = useLocation();

  return pathname === "/dashboard/suppliers" || pathname === "/dashboard/suppliers/" ? <Suppliers /> : <Outlet />;
}

export const Route = createFileRoute("/dashboard/suppliers")({ component: SuppliersRouteLayout });
