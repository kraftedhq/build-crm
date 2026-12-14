import { Link } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { FeatureLayout } from "@/components/layouts/feature-layout";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import useGetRequest from "@/hooks/use-get-request";
import type { StockMovement } from "@/types";

export function StockMovementsPage() {
  const { data, isLoading, isError } = useGetRequest<StockMovement[]>("inventory/movements", "stock-movements");
  const movements = data?.data ?? [];

  return (
    <FeatureLayout
      icon="stock"
      title="Stock In / Out"
      description="Recent stock movements across warehouses."
      action={
        <Button asChild>
          <Link to="/dashboard/inventory/stock-movement/create-new">
            <Plus aria-hidden="true" />
            Record movement
          </Link>
        </Button>
      }>
      <div className="bg-background overflow-hidden">
        <DataTable
          data={movements}
          isLoading={isLoading}
          isError={isError}
          loadingMessage="Loading stock movements..."
          errorMessage="Could not load stock movements."
          emptyMessage="No stock movements have been recorded."
          columns={[
            { header: "Number", accessor: "number", cell: (movement) => movement.number },
            {
              header: "Date",
              cell: (movement) => (movement.movement_date ? new Date(movement.movement_date).toLocaleDateString() : "—")
            },
            { header: "Material", accessor: "material_name", cell: (movement) => movement.material_name },
            { header: "Warehouse", accessor: "warehouse_name", cell: (movement) => movement.warehouse_name },
            {
              header: "Type",
              accessor: "movement_type",
              cell: (movement) => (
                <span className={movement.movement_type === "IN" ? "text-emerald-700" : "text-amber-700"}>
                  {movement.movement_type === "IN" ? "Stock in" : "Stock out"}
                </span>
              )
            },
            {
              header: "Quantity",
              accessor: "quantity",
              cell: (movement) => Number(movement.quantity).toLocaleString()
            }
          ]}
        />
      </div>
    </FeatureLayout>
  );
}
