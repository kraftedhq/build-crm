import { Outlet, createFileRoute, useLocation } from "@tanstack/react-router";
import { PayrollPage } from "@/features/payroll/payroll";

function PayrollRouteLayout() {
  const { pathname } = useLocation();
  return pathname === "/dashboard/payroll" || pathname === "/dashboard/payroll/" ? <PayrollPage /> : <Outlet />;
}

export const Route = createFileRoute("/dashboard/payroll")({ component: PayrollRouteLayout });
