import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { useConfirmDialog } from "@/components/confirm-dialog";
import { DataPagination } from "@/components/data-pagination";
import { EntityPageActions, EntitySelectionActions } from "@/components/entity-list-actions";
import { FeatureLayout } from "@/components/layouts/feature-layout";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import useGetRequest from "@/hooks/use-get-request";
import { notifyError, notifySuccess } from "@/lib/utils";
import { deleteApi } from "@/services/api-service";
import type { InventoryItem } from "@/types";

const PAGE_SIZE = 20;

export function WarehouseInventoryPage() {
  const confirmDialog = useConfirmDialog();
  const [page, setPage] = useState(1);
  const { data, isLoading, isError } = useGetRequest<InventoryItem[]>("inventory", "inventory");
  const queryClient = useQueryClient();
  const deleteItem = useMutation({
    mutationFn: (id: string) => deleteApi(`inventory/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["inventory"] })
  });
  const items = data?.data ?? [];
  const visibleItems = items.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  function exportRows(rows: InventoryItem[], filename: string) {
    const escape = (value: unknown) => `"${String(value ?? "").replaceAll('"', '""')}"`;
    const csv = [
      ["Material", "Warehouse", "Quantity", "Reorder level", "Status"],
      ...rows.map((item) => [
        item.material_name,
        item.warehouse_name,
        item.quantity,
        item.reorder_level,
        item.low_stock ? "Low stock" : "In stock"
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

  async function deleteRows(rows: InventoryItem[], clearSelection: () => void) {
    if (
      !(await confirmDialog({
        title: "Delete inventory records",
        description: `Delete ${rows.length} selected inventory record${rows.length === 1 ? "" : "s"}? This action cannot be undone.`
      }))
    )
      return;
    try {
      await Promise.all(rows.map((item) => deleteItem.mutateAsync(item.id)));
      await queryClient.invalidateQueries({ queryKey: ["inventory"] });
      notifySuccess(`${rows.length} inventory record${rows.length === 1 ? "" : "s"} deleted`);
      clearSelection();
    } catch {
      notifyError("Selected inventory records could not be deleted");
    }
  }

  return (
    <FeatureLayout
      icon="inventory"
      title="Warehouse Inventory"
      description="Track material quantities and reorder levels."
      action={
        <EntityPageActions
          createAction={
            <Button asChild>
              <Link to="/dashboard/inventory/warehouse/create-new">
                <Plus aria-hidden="true" />
                New
              </Link>
            </Button>
          }
          onExportAll={() => exportRows(items, "inventory.csv")}
          onRefresh={() => {
            void queryClient.invalidateQueries({ queryKey: ["inventory"] });
            notifySuccess("Inventory list refreshed");
          }}
        />
      }>
      <section className="space-y-5">
        <div className="bg-background overflow-hidden">
          <DataTable
            data={visibleItems}
            selectable
            selectionActions={(selectedRows, clearSelection) => (
              <EntitySelectionActions
                selectedRows={selectedRows}
                clearSelection={clearSelection}
                onExport={(rows) => exportRows(rows, "selected-inventory.csv")}
                onDelete={(rows) => void deleteRows(rows, clearSelection)}
              />
            )}
            isLoading={isLoading}
            isError={isError}
            loadingMessage="Loading inventory..."
            errorMessage="Could not load inventory."
            emptyMessage="No inventory items. Add an item to start tracking stock."
            columns={[
              { header: "Material", accessor: "material_name", cell: (item) => item.material_name || "—" },
              { header: "Warehouse", accessor: "warehouse_name", cell: (item) => item.warehouse_name || "—" },
              { header: "Quantity", accessor: "quantity", cell: (item) => Number(item.quantity).toLocaleString() },
              {
                header: "Reorder level",
                accessor: "reorder_level",
                cell: (item) => Number(item.reorder_level).toLocaleString()
              },
              {
                header: "Status",
                accessor: "low_stock",
                cell: (item) => (
                  <span className={item.low_stock ? "text-destructive font-medium" : "text-emerald-700"}>
                    {item.low_stock ? "Low stock" : "In stock"}
                  </span>
                )
              }
            ]}
          />
        </div>
        {items.length > 0 && (
          <DataPagination
            page={page}
            pageSize={PAGE_SIZE}
            totalCount={items.length}
            itemLabel="inventory records"
            onPageChange={setPage}
          />
        )}
      </section>
    </FeatureLayout>
  );
}
