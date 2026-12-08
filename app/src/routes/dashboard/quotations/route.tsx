import { Outlet, createFileRoute, useLocation } from "@tanstack/react-router";
import { Quotations } from "@/features/quotations/quotations";

function QuotationsRouteLayout() {
  const { pathname } = useLocation();

  return pathname === "/dashboard/quotations" || pathname === "/dashboard/quotations/" ? <Quotations /> : <Outlet />;
}

export const Route = createFileRoute("/dashboard/quotations")({ component: QuotationsRouteLayout });
