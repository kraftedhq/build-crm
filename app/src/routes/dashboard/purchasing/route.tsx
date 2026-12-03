import { Outlet, createFileRoute, useLocation } from "@tanstack/react-router";
import { PurchasingPage } from "@/features/purchasing/purchasing";

function PurchasingRouteLayout() {
  const { pathname } = useLocation();
  return pathname === "/dashboard/purchasing" || pathname === "/dashboard/purchasing/" ? (
    <PurchasingPage />
  ) : (
    <Outlet />
  );
}

export const Route = createFileRoute("/dashboard/purchasing")({ component: PurchasingRouteLayout });
