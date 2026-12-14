import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link, useParams } from "@tanstack/react-router";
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
import type { Warehouse } from "@/types";

const PAGE_SIZE = 20;

export function WarehousesPage() {
  const [page, setPage] = useState(1);
  const confirmDialog = useConfirmDialog();
  const { data, isLoading, isError } = useGetRequest<Warehouse[]>("inventory/warehouses", "warehouses");
  const queryClient = useQueryClient();
  const deleteWarehouse = useMutation({
    mutationFn: (id: string) => deleteApi(`warehouses/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["warehouses"] })
  });
  const warehouses = data?.data ?? [];
  const visibleWarehouses = warehouses.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  function exportRows(rows: Warehouse[], filename: string) {
    const escape = (value: unknown) => `"${String(value ?? "").replaceAll('"', '""')}"`;
    const csv = [
      ["Name", "Location", "Total area (m²)"],
      ...rows.map((item) => [item.name, item.location ?? "", item.total_square_metres ?? 0])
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

  async function deleteRows(rows: Warehouse[], clearSelection: () => void) {
    if (
      !(await confirmDialog({
        title: "Delete warehouses",
        description: `Delete ${rows.length} selected warehouse${rows.length === 1 ? "" : "s"}? This action cannot be undone.`
      }))
    )
      return;
    try {
      await Promise.all(rows.map((item) => deleteWarehouse.mutateAsync(item.id)));
      await queryClient.invalidateQueries({ queryKey: ["warehouses"] });
      notifySuccess(`${rows.length} warehouse${rows.length === 1 ? "" : "s"} deleted`);
      clearSelection();
    } catch {
      notifyError("Selected warehouses could not be deleted");
    }
  }

  return (
    <FeatureLayout
      icon="warehouses"
      title="Warehouses"
      description="Manage warehouse locations and capacity."
      action={
        <EntityPageActions
          createAction={
            <Button asChild>
              <Link to="/dashboard/inventory/warehouses/create-new">
                <Plus aria-hidden="true" />
                New
              </Link>
            </Button>
          }
          onExportAll={() => exportRows(warehouses, "warehouses.csv")}
          onRefresh={() => {
            void queryClient.invalidateQueries({ queryKey: ["warehouses"] });
            notifySuccess("Warehouse list refreshed");
          }}
        />
      }>
      <div className="bg-background overflow-hidden">
        <DataTable
          data={visibleWarehouses}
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
            }
          ]}
          selectable
          selectionActions={(selectedRows, clearSelection) => (
            <EntitySelectionActions
              selectedRows={selectedRows}
              clearSelection={clearSelection}
              onExport={(rows) => exportRows(rows, "selected-warehouses.csv")}
              onDelete={(rows) => void deleteRows(rows, clearSelection)}
            />
          )}
        />
      </div>
      <DataPagination
        page={page}
        pageSize={PAGE_SIZE}
        totalCount={warehouses.length}
        itemLabel="warehouses"
        disabled={isLoading}
        onPageChange={setPage}
      />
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
