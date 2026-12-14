import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link, useParams } from "@tanstack/react-router";
import { Eye, Pencil, Plus, Trash2 } from "lucide-react";
import { useConfirmDialog } from "@/components/confirm-dialog";
import { FeatureLayout } from "@/components/layouts/feature-layout";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import useGetRequest from "@/hooks/use-get-request";
import { notifyError, notifySuccess } from "@/lib/utils";
import { deleteApi } from "@/services/api-service";
import type { Warehouse } from "@/types";

export function WarehousesPage() {
  const confirmDialog = useConfirmDialog();
  const { data, isLoading, isError } = useGetRequest<Warehouse[]>("inventory/warehouses", "warehouses");
  const queryClient = useQueryClient();
  const deleteWarehouse = useMutation({
    mutationFn: (id: string) => deleteApi(`warehouses/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["warehouses"] })
  });
  const warehouses = data?.data ?? [];

  async function removeWarehouse(warehouse: Warehouse) {
    if (!(await confirmDialog({ title: "Delete warehouse", description: `Delete warehouse "${warehouse.name}"?` })))
      return;

    try {
      await deleteWarehouse.mutateAsync(warehouse.id);
      notifySuccess("Warehouse deleted");
    } catch (error) {
      notifyError(error instanceof Error ? error.message : "Warehouse could not be deleted");
    }
  }

  return (
    <FeatureLayout
      icon="warehouses"
      title="Warehouses"
      description="Manage warehouse locations and capacity."
      action={
        <Button asChild>
          <Link to="/dashboard/inventory/warehouses/create-new">
            <Plus aria-hidden="true" />
            Add warehouse
          </Link>
        </Button>
      }>
      <div className="bg-background overflow-hidden">
        <DataTable
          data={warehouses}
          isLoading={isLoading}
          isError={isError}
          loadingMessage="Loading warehouses..."
          errorMessage="Could not load warehouses."
          emptyMessage="No warehouses found. Add a warehouse before creating inventory items."
          columns={[
            { header: "Name", accessor: "name", cell: (warehouse) => warehouse.name },
            { header: "Location", accessor: "location", cell: (warehouse) => warehouse.location || "—" },
            {
              header: "Total area",
              accessor: "total_square_metres",
              cell: (warehouse) => `${Number(warehouse.total_square_metres || 0).toLocaleString()} m²`
            },
            {
              header: <span className="block text-right">Actions</span>,
              className: "text-right",
              cell: (warehouse) => (
                <div className="flex justify-end gap-1">
                  <Button asChild size="icon-sm" variant="ghost" aria-label={`View ${warehouse.name}`}>
                    <Link to="/dashboard/inventory/warehouses/$id" params={{ id: warehouse.id }}>
                      <Eye aria-hidden="true" />
                    </Link>
                  </Button>
                  <Button asChild size="icon-sm" variant="ghost" aria-label={`Edit ${warehouse.name}`}>
                    <Link to="/dashboard/inventory/warehouses/edit/$id" params={{ id: warehouse.id }}>
                      <Pencil aria-hidden="true" />
                    </Link>
                  </Button>
                  <Button
                    size="icon-sm"
                    variant="ghost"
                    aria-label={`Delete ${warehouse.name}`}
                    disabled={deleteWarehouse.isPending}
                    onClick={() => removeWarehouse(warehouse)}>
                    <Trash2 aria-hidden="true" />
                  </Button>
                </div>
              )
            }
          ]}
        />
      </div>
    </FeatureLayout>
  );
}

export function WarehouseDetailsPage() {
  const { id } = useParams({ from: "/dashboard/inventory/warehouses/$id" });
  const { data, isLoading, isError } = useGetRequest<Warehouse>(`warehouses/${id}`, `warehouse-${id}`, {
    id,
    queryKey: "warehouse"
  });
  const warehouse = data?.data;

  if (isLoading) return <p className="text-muted-foreground text-sm">Loading warehouse...</p>;
  if (isError || !warehouse) return <p className="text-destructive text-sm">Could not load this warehouse.</p>;

  return (
    <FeatureLayout
      icon="warehouses"
      title={warehouse.name}
      description="Warehouse"
      action={
        <Button asChild variant="outline">
          <Link to="/dashboard/inventory/warehouses/edit/$id" params={{ id }}>
            Edit warehouse
          </Link>
        </Button>
      }>
      <dl className="grid gap-5 border-t py-5 sm:grid-cols-2">
        <div>
          <dt className="text-muted-foreground text-sm">Location</dt>
          <dd className="mt-1 text-sm font-medium">{warehouse.location || "—"}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground text-sm">Total area</dt>
          <dd className="mt-1 text-sm font-medium">{Number(warehouse.total_square_metres || 0).toLocaleString()} m²</dd>
        </div>
      </dl>
    </FeatureLayout>
  );
}
