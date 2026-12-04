import { useEffect } from "react";
import { Outlet, useLocation, useNavigate } from "@tanstack/react-router";
import DefaultLayout from "@/components/layouts/dashboard-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/hooks/use-auth";
import useGetRequest from "@/hooks/use-get-request";

interface DashboardMetrics {
  draft_quotations: number;
  pending_review_quotations: number;
  deposit_required_quotations: number;
  pending_approval_quotations: number;
  warehouses: number;
  inventory_items: number;
  stock_in: number;
  stock_out: number;
  low_stock_items: number;
  personnel: number;
  active_personnel: number;
  work_activities: number;
  planned_activities: number;
  in_progress_activities: number;
}

const metricCards: Array<{ key: keyof DashboardMetrics; label: string }> = [
  { key: "draft_quotations", label: "Draft Quotations" },
  { key: "pending_review_quotations", label: "Quotations Pending Review" },
  { key: "deposit_required_quotations", label: "Deposit Required Quotations" },
  { key: "pending_approval_quotations", label: "Quotations Pending Approval" },
  { key: "warehouses", label: "Warehouses" },
  { key: "inventory_items", label: "Inventory Items" },
  { key: "stock_in", label: "Stock In" },
  { key: "stock_out", label: "Stock Out" },
  { key: "low_stock_items", label: "Low Stock Items" },
  { key: "personnel", label: "Personnel" },
  { key: "active_personnel", label: "Active Personnel" },
  { key: "work_activities", label: "Work Activities" },
  { key: "planned_activities", label: "Planned Activities" },
  { key: "in_progress_activities", label: "In-Progress Activities" }
];

export function Dashboard() {
  const { isAuthenticated, isValidatingSession } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { data: response, isLoading } = useGetRequest<DashboardMetrics>("metrics", "dashboard_metrics", {
    enabled: isAuthenticated && !isValidatingSession
  });

  useEffect(() => {
    if (!isValidatingSession && !isAuthenticated) {
      void navigate({ to: "/", replace: true });
    }
  }, [isAuthenticated, isValidatingSession, navigate]);

  if (isValidatingSession) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Skeleton className="h-10 w-40" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <DefaultLayout>
      {pathname === "/dashboard" || pathname === "/dashboard/" ? (
        <>
          <div className="mb-6">
            <h1 className="text-xl font-bold">Dashboard Snapshots</h1>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-6 xl:grid-cols-4 2xl:gap-7.5">
            {metricCards.map(({ key, label }) => (
              <Card key={key}>
                <CardHeader>
                  <CardTitle className="text-sm font-medium">{label}</CardTitle>
                </CardHeader>
                <CardContent>
                  {isLoading ? (
                    <Skeleton className="h-8 w-16" />
                  ) : (
                    <p className="text-2xl font-semibold">{response?.data?.[key] ?? 0}</p>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </>
      ) : (
        <Outlet />
      )}
    </DefaultLayout>
  );
}

export default Dashboard;
