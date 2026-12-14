import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Trash2 } from "lucide-react";
import { useConfirmDialog } from "@/components/confirm-dialog";
import { DataPagination } from "@/components/data-pagination";
import { FeatureLayout } from "@/components/layouts/feature-layout";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { MaterialPriceCreateSheet } from "@/features/material-prices/material-price-create-sheet";
import { MaterialPriceDetailsSheet } from "@/features/material-prices/material-price-details-sheet";
import { MaterialPriceEditSheet } from "@/features/material-prices/material-price-edit-sheet";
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

  return (
    <FeatureLayout
      icon="materials"
      title="Material Prices"
      description="Materials and current unit costs"
      action={<MaterialPriceCreateSheet />}>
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
            },
            {
              header: <span className="block text-right">Actions</span>,
              className: "text-right",
              cell: (material) => (
                <div className="flex justify-end gap-1">
                  <MaterialPriceDetailsSheet number={material.id} name={material.name} />
                  <MaterialPriceEditSheet number={material.id} name={material.name} iconOnly />
                  <Button
                    size="icon-sm"
                    variant="ghost"
                    aria-label={`Delete ${material.name}`}
                    disabled={false}
                    onClick={async () => {
                      if (
                        !(await confirmDialog({
                          title: "Delete material price",
                          description: "Delete this material price? This action cannot be undone."
                        }))
                      )
                        return;
                      try {
                        await deleteMaterialPrice.mutateAsync(material.id);
                        notifySuccess("Material price deleted");
                      } catch {
                        notifyError("Material price could not be deleted");
                      }
                    }}>
                    <Trash2 aria-hidden="true" />
                  </Button>
                </div>
              )
            }
          ]}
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
