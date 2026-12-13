import { Outlet, createFileRoute, useLocation } from "@tanstack/react-router";
import { PurchasingPage } from "@/features/purchase-orders/purchase-orders";

function PurchasingRouteLayout() {
  const { pathname } = useLocation();
  return pathname === "/dashboard/purchase-orders" || pathname === "/dashboard/purchase-orders/" ? (
    <PurchasingPage />
  ) : (
    <Outlet />
  );
}

export const Route = createFileRoute("/dashboard/purchase-orders")({ component: PurchasingRouteLayout });
