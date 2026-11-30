import { Outlet, createFileRoute, useLocation } from "@tanstack/react-router";
import { QuotationsPage } from "@/features/quotations/quotations";

function QuotationsRouteLayout() {
  const { pathname } = useLocation();

  return pathname === "/dashboard/quotations" || pathname === "/dashboard/quotations/" ? (
    <QuotationsPage />
  ) : (
    <Outlet />
  );
}

export const Route = createFileRoute("/dashboard/quotations")({ component: QuotationsRouteLayout });
