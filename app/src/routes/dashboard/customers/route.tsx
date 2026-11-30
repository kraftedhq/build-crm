import { Outlet, createFileRoute, useLocation } from "@tanstack/react-router";
import { Customers } from "@/features/customers/customers";

function CustomersRouteLayout() {
  const { pathname } = useLocation();

  return pathname === "/dashboard/customers" || pathname === "/dashboard/customers/" ? <Customers /> : <Outlet />;
}

export const Route = createFileRoute("/dashboard/customers")({ component: CustomersRouteLayout });
