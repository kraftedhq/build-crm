import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { Eye, Pencil, Plus, Trash2 } from "lucide-react";
import { useConfirmDialog } from "@/components/confirm-dialog";
import { FeatureLayout } from "@/components/layouts/feature-layout";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import useGetRequest from "@/hooks/use-get-request";
import { getCurrencySymbol, notifyError, notifySuccess } from "@/lib/utils";
import { deleteApi } from "@/services/api-service";
import type { PurchaseOrder } from "@/types";

export function PurchasingPage() {
  const confirmDialog = useConfirmDialog();
  const { data, isLoading, isError } = useGetRequest<PurchaseOrder[]>("purchasing", "purchase_orders", {
    queryKey: ["purchase_orders"]
  });
  const queryClient = useQueryClient();
  const remove = useMutation({
    mutationFn: (id: string) => deleteApi(`purchasing/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["purchase_orders"] })
  });
  const orders = data?.data ?? [];

  async function removeOrder(item: PurchaseOrder) {
    if (
      !(await confirmDialog({
        title: "Delete purchase order",
        description: `Delete purchase order "${item.number || item.id}"?`
      }))
    )
      return;
    try {
      await remove.mutateAsync(item.id);
      notifySuccess("Purchase order deleted");
    } catch {
      notifyError("Purchase order could not be deleted");
    }
  }

  return (
    <FeatureLayout
      icon="purchasing"
      title="Purchasing"
      description="Purchase orders and supplier commitments"
      action={
        <Button asChild>
          <Link to="/dashboard/purchase-orders/create">
            <Plus aria-hidden="true" />
            Create purchase order
          </Link>
        </Button>
      }>
      <DataTable
        data={orders}
        isLoading={isLoading}
        isError={isError}
        loadingMessage="Loading purchase orders..."
        errorMessage="Could not load purchase orders."
        emptyMessage="No purchase orders found."
        columns={[
          { header: "NO.", accessor: "number", cell: (item) => item.number || "—" },
          {
            header: "Requisition",
            accessor: "requisition",
            cell: (item) => item.requisition?.number || item.requisition?.title || "—"
          },
          { header: "Supplier", accessor: "supplier", cell: (item) => item.supplier?.name || "—" },
          { header: "Status", accessor: "status", cell: (item) => item.status || "—" },
          {
            header: `Subtotal (${getCurrencySymbol()})`,
            accessor: "subtotal",
            cell: (item) => item.subtotal?.toFixed(2) ?? "0.00"
          },
          {
            header: `Tax (${getCurrencySymbol()})`,
            accessor: "tax_total",
            cell: (item) => item.tax_total?.toFixed(2) ?? "0.00"
          },
          {
            header: `Total (${getCurrencySymbol()})`,
            accessor: "grand_total",
            cell: (item) => item.grand_total?.toFixed(2) ?? "0.00"
          },
          { header: "Created", accessor: "created_at", cell: (item) => item.created_at?.slice(0, 10) || "—" },
          {
            header: <span className="block text-right">Actions</span>,
            className: "text-right",
            cell: (item) => (
              <div className="flex justify-end gap-1">
                <Button asChild size="icon-sm" variant="ghost" aria-label={`View ${item.number || item.id}`}>
                  <Link to="/dashboard/purchase-orders/$id" params={{ id: item.id }}>
                    <Eye aria-hidden="true" />
                  </Link>
                </Button>
                <Button asChild size="icon-sm" variant="ghost" aria-label={`Edit ${item.number || item.id}`}>
                  <Link to="/dashboard/purchase-orders/edit/$id" params={{ id: item.id }}>
                    <Pencil aria-hidden="true" />
                  </Link>
                </Button>
                <Button
                  size="icon-sm"
                  variant="ghost"
                  aria-label={`Delete ${item.id}`}
                  disabled={remove.isPending}
                  onClick={() => void removeOrder(item)}>
                  <Trash2 aria-hidden="true" />
                </Button>
              </div>
            )
          }
        ]}
      />
    </FeatureLayout>
  );
}
