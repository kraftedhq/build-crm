import { Outlet, createFileRoute, useLocation } from "@tanstack/react-router";
import { StockMovementsPage } from "@/features/inventory/stock-movements";

function StockMovementsRouteLayout() {
  const { pathname } = useLocation();

  return pathname === "/dashboard/inventory/stock-movement" || pathname === "/dashboard/inventory/stock-movement/" ? (
    <StockMovementsPage />
  ) : (
    <Outlet />
  );
}

export const Route = createFileRoute("/dashboard/inventory/stock-movement")({
  component: StockMovementsRouteLayout
});
