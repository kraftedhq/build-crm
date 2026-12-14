import { Outlet, createFileRoute, useLocation } from "@tanstack/react-router";
import { WarehouseInventoryPage } from "@/features/inventory/warehouse-inventory";

function WarehouseInventoryRouteLayout() {
  const { pathname } = useLocation();

  return pathname === "/dashboard/inventory/warehouse" || pathname === "/dashboard/inventory/warehouse/" ? (
    <WarehouseInventoryPage />
  ) : (
    <Outlet />
  );
}

export const Route = createFileRoute("/dashboard/inventory/warehouse")({
  component: WarehouseInventoryRouteLayout
});
