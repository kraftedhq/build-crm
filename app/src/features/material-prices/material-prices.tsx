import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useConfirmDialog } from "@/components/confirm-dialog";
import { DataPagination } from "@/components/data-pagination";
import { EntityPageActions, EntitySelectionActions } from "@/components/entity-list-actions";
import { FeatureLayout } from "@/components/layouts/feature-layout";
import { DataTable } from "@/components/ui/data-table";
import { MaterialPriceCreateSheet } from "@/features/material-prices/material-price-create-sheet";
import useGetRequest from "@/hooks/use-get-request";
import { formatCurrency, formatTimestamp, getCurrencySymbol, notifyError, notifySuccess } from "@/lib/utils";
import { deleteApi } from "@/services/api-service";
import type { MaterialPrice } from "@/types";

const PAGE_SIZE = 20;

export function MaterialPricesPage() {
  const confirmDialog = useConfirmDialog();
  const [page, setPage] = useState(1);
  const url = `material-prices?page=${page}&per_page=${PAGE_SIZE}`;
  const { data, isError, isLoading } = useGetRequest<MaterialPrice[]>(url, "material-prices");
  const queryClient = useQueryClient();
  const deleteMaterialPrice = useMutation({
    mutationFn: (id: string) => deleteApi(`material-prices/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["material-prices"] })
  });
  const materials = data?.data ?? [];

  function exportRows(rows: MaterialPrice[], filename: string) {
    const escape = (value: unknown) => `"${String(value ?? "").replaceAll('"', '""')}"`;
    const csv = [
      ["Name", `Unit cost (${getCurrencySymbol()})`, "Created", "Updated"],
      ...rows.map((item) => [
        item.name,
        item.unit_cost,
        formatTimestamp(item.created_at),
        formatTimestamp(item.updated_at)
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

  async function deleteRows(rows: MaterialPrice[], clearSelection: () => void) {
    if (
      !(await confirmDialog({
        title: "Delete material prices",
        description: `Delete ${rows.length} selected material price${rows.length === 1 ? "" : "s"}? This action cannot be undone.`
      }))
    )
      return;
    try {
      await Promise.all(rows.map((item) => deleteMaterialPrice.mutateAsync(item.id)));
      await queryClient.invalidateQueries({ queryKey: ["material-prices"] });
      notifySuccess(`${rows.length} material price${rows.length === 1 ? "" : "s"} deleted`);
      clearSelection();
    } catch {
      notifyError("Selected material prices could not be deleted");
    }
  }

  return (
    <FeatureLayout
      icon="materials"
      title="Material Prices"
      description="Materials and current unit costs"
      action={
        <EntityPageActions
          createAction={<MaterialPriceCreateSheet />}
          onExportAll={() => exportRows(materials, "material-prices.csv")}
          onRefresh={() => {
            void queryClient.invalidateQueries({ queryKey: ["material-prices"] });
            notifySuccess("Material price list refreshed");
          }}
        />
      }>
      <div className="overflow-hidden bg-white">
        <DataTable
          data={materials}
          isLoading={isLoading}
          isError={isError}
          loadingMessage="Loading materials..."
          errorMessage="Could not load materials."
          emptyMessage="No materials found."
          columns={[
            { header: "Name", accessor: "name", cell: (material) => material.name },
            {
              header: `Unit cost (${getCurrencySymbol()})`,
              accessor: "unit_cost",
              cell: (material) => formatCurrency(material.unit_cost)
            },
            {
              header: "Created At",
              accessor: "created_at",
              cell: (material) => formatTimestamp(material.created_at)
            },
            {
              header: "Updated At",
              accessor: "updated_at",
              cell: (material) => formatTimestamp(material.updated_at)
            }
          ]}
          selectable
          selectionActions={(selectedRows, clearSelection) => (
            <EntitySelectionActions
              selectedRows={selectedRows}
              clearSelection={clearSelection}
              onExport={(rows) => exportRows(rows, "selected-material-prices.csv")}
              onDelete={(rows) => void deleteRows(rows, clearSelection)}
            />
          )}
        />
      </div>

      <DataPagination
        page={page}
        pageSize={PAGE_SIZE}
        totalCount={data?.total ?? materials.length}
        itemLabel="materials"
        onPageChange={setPage}
      />
    </FeatureLayout>
  );
}
