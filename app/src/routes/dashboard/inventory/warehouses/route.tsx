import { Outlet, createFileRoute, useLocation } from "@tanstack/react-router";
import { WarehousesPage } from "@/features/inventory/warehouses";

function WarehousesRouteLayout() {
  const { pathname } = useLocation();

  return pathname === "/dashboard/inventory/warehouses" || pathname === "/dashboard/inventory/warehouses/" ? (
    <WarehousesPage />
  ) : (
    <Outlet />
  );
}

export const Route = createFileRoute("/dashboard/inventory/warehouses")({
  component: WarehousesRouteLayout
});
