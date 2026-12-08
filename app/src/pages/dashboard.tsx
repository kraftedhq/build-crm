import { useEffect } from "react";
import { Link, Outlet, useLocation, useNavigate } from "@tanstack/react-router";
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
  departments: number;
  customers: number;
  suppliers: number;
  materials: number;
  bids: number;
  requisitions: number;
  purchase_orders: number;
  subcontracts: number;
  payroll: number;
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

const metricCards: Array<{ key: keyof DashboardMetrics; label: string; to: string }> = [
  { key: "draft_quotations", label: "Draft Quotations", to: "/dashboard/quotations" },
  { key: "pending_review_quotations", label: "Quotations Pending Review", to: "/dashboard/quotations" },
  { key: "deposit_required_quotations", label: "Deposit Required Quotations", to: "/dashboard/quotations" },
  { key: "pending_approval_quotations", label: "Quotations Pending Approval", to: "/dashboard/quotations" },
  { key: "warehouses", label: "Warehouses", to: "/dashboard/inventory/warehouses" },
  { key: "departments", label: "Departments", to: "/dashboard/departments" },
  { key: "customers", label: "Customers", to: "/dashboard/customers" },
  { key: "suppliers", label: "Suppliers", to: "/dashboard/suppliers" },
  { key: "materials", label: "Materials", to: "/dashboard/material-prices" },
  { key: "bids", label: "Bids", to: "/dashboard/bidding" },
  { key: "requisitions", label: "Requisitions", to: "/dashboard/requisitions" },
  { key: "purchase_orders", label: "Purchase Orders", to: "/dashboard/purchasing" },
  { key: "subcontracts", label: "Subcontracts", to: "/dashboard/subcontracts" },
  { key: "payroll", label: "Payroll Records", to: "/dashboard/payroll" },
  { key: "inventory_items", label: "Inventory Items", to: "/dashboard/inventory/warehouse" },
  { key: "stock_in", label: "Stock In", to: "/dashboard/inventory/stock-movement" },
  { key: "stock_out", label: "Stock Out", to: "/dashboard/inventory/stock-movement" },
  { key: "low_stock_items", label: "Low Stock Items", to: "/dashboard/inventory/warehouse" },
  { key: "personnel", label: "Personnel", to: "/dashboard/personnel" },
  { key: "active_personnel", label: "Active Personnel", to: "/dashboard/personnel" },
  { key: "work_activities", label: "Work Activities", to: "/dashboard/work-activities" },
  { key: "planned_activities", label: "Planned Activities", to: "/dashboard/work-activities" },
  { key: "in_progress_activities", label: "In-Progress Activities", to: "/dashboard/work-activities" }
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
            {metricCards.map(({ key, label, to }) => (
              <Link
                key={key}
                to={to}
                className="focus-visible:ring-ring block rounded-xl focus-visible:ring-2 focus-visible:outline-none">
                <Card className="hover:border-primary/50 hover:bg-accent/10 h-full transition-colors">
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
              </Link>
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
