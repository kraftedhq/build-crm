import { Outlet, createFileRoute, useLocation } from "@tanstack/react-router";
import { BiddingPage } from "@/features/bidding/bidding";

function BiddingRouteLayout() {
  const { pathname } = useLocation();
  return pathname === "/dashboard/bidding" || pathname === "/dashboard/bidding/" ? <BiddingPage /> : <Outlet />;
}

export const Route = createFileRoute("/dashboard/bidding")({ component: BiddingRouteLayout });
