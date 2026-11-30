import { Outlet, createFileRoute, useLocation } from "@tanstack/react-router";
import { MaterialPricesPage } from "@/features/material-prices/material-prices";

function MaterialPricesRouteLayout() {
  const { pathname } = useLocation();

  return pathname === "/dashboard/material-prices" || pathname === "/dashboard/material-prices/" ? (
    <MaterialPricesPage />
  ) : (
    <Outlet />
  );
}

export const Route = createFileRoute("/dashboard/material-prices")({ component: MaterialPricesRouteLayout });
