import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { DataPagination } from "@/components/data-pagination";
import { EntityPageActions, EntitySelectionActions } from "@/components/entity-list-actions";
import { FeatureLayout } from "@/components/layouts/feature-layout";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import useGetRequest from "@/hooks/use-get-request";
import { notifySuccess } from "@/lib/utils";
import type { StockMovement } from "@/types";

const PAGE_SIZE = 20;

export function StockMovementsPage() {
  const [page, setPage] = useState(1);
  const { data, isLoading, isError } = useGetRequest<StockMovement[]>("inventory/movements", "stock-movements");
  const queryClient = useQueryClient();
  const movements = data?.data ?? [];
  const visibleMovements = movements.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  function exportRows(rows: StockMovement[], filename: string) {
    const escape = (value: unknown) => `"${String(value ?? "").replaceAll('"', '""')}"`;
    const csv = [
      ["Number", "Date", "Material", "Warehouse", "Type", "Quantity"],
      ...rows.map((item) => [
        item.number,
        item.movement_date ?? "",
        item.material_name,
        item.warehouse_name,
        item.movement_type,
        item.quantity
      ])
    ]
      .map((row) => row.map(escape).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <FeatureLayout
      icon="stock"
      title="Stock In / Out"
      description="Recent stock movements across warehouses."
      action={
        <EntityPageActions
          createAction={
            <Button asChild>
              <Link to="/dashboard/inventory/stock-movement/create-new">
                <Plus aria-hidden="true" />
                New
              </Link>
            </Button>
          }
          onExportAll={() => exportRows(movements, "stock-movements.csv")}
          onRefresh={() => {
            void queryClient.invalidateQueries({ queryKey: ["stock-movements"] });
            notifySuccess("Stock movement list refreshed");
          }}
        />
      }>
      <div className="bg-background overflow-hidden">
        <DataTable
          data={visibleMovements}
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
          selectable
          selectionActions={(selectedRows, clearSelection) => (
            <EntitySelectionActions
              selectedRows={selectedRows}
              clearSelection={clearSelection}
              onExport={(rows) => exportRows(rows, "selected-stock-movements.csv")}
            />
          )}
        />
      </div>
      <DataPagination
        page={page}
        pageSize={PAGE_SIZE}
        totalCount={movements.length}
        itemLabel="stock movements"
        disabled={isLoading}
        onPageChange={setPage}
      />
    </FeatureLayout>
  );
}
