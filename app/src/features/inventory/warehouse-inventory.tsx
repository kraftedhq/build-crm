import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { useConfirmDialog } from "@/components/confirm-dialog";
import { DataPagination } from "@/components/data-pagination";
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

  async function removeItem(item: InventoryItem) {
    if (
      !(await confirmDialog({
        title: "Delete inventory record",
        description: `Delete the ${item.material_name} inventory record?`
      }))
    )
      return;
    try {
      await deleteItem.mutateAsync(item.id);
      notifySuccess("Inventory item deleted");
    } catch {
      notifyError("Inventory item could not be deleted");
    }
  }

  return (
    <FeatureLayout
      icon="inventory"
      title="Warehouse Inventory"
      description="Track material quantities and reorder levels."
      action={
        <Button asChild>
          <Link to="/dashboard/inventory/warehouse/create-new">
            <Plus aria-hidden="true" />
            Add inventory item
          </Link>
        </Button>
      }>
      <section className="space-y-5">
        <div className="bg-background overflow-hidden">
          <DataTable
            data={visibleItems}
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
              },
              {
                header: <span className="block text-right">Actions</span>,
                className: "text-right",
                cell: (item) => (
                  <div className="flex justify-end gap-1">
                    <Button asChild size="icon-sm" variant="ghost" aria-label={`Edit ${item.material_name} inventory`}>
                      <Link to="/dashboard/inventory/warehouse/edit/$id" params={{ id: item.id }}>
                        <Pencil aria-hidden="true" />
                      </Link>
                    </Button>
                    <Button
                      size="icon-sm"
                      variant="ghost"
                      aria-label={`Delete ${item.material_name} inventory`}
                      disabled={deleteItem.isPending}
                      onClick={() => removeItem(item)}>
                      <Trash2 aria-hidden="true" />
                    </Button>
                  </div>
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
