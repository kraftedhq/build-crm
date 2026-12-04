import { type SubmitEvent, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Search, Trash2 } from "lucide-react";
import { useConfirmDialog } from "@/components/confirm-dialog";
import { DataPagination } from "@/components/data-pagination";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { Input } from "@/components/ui/input";
import { MaterialPriceCreateSheet } from "@/features/material-prices/material-price-create-sheet";
import { MaterialPriceDetailsSheet } from "@/features/material-prices/material-price-details-sheet";
import { MaterialPriceEditSheet } from "@/features/material-prices/material-price-edit-sheet";
import useGetRequest from "@/hooks/use-get-request";
import { formatCurrency, formatTimestamp, notifyError, notifySuccess } from "@/lib/utils";
import { deleteApi } from "@/services/api-service";
import type { MaterialPrice } from "@/types";

const PAGE_SIZE = 20;

export function MaterialPricesPage() {
  const confirmDialog = useConfirmDialog();
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const url = searchTerm
    ? `material-prices/search?query=${encodeURIComponent(searchTerm)}`
    : `material-prices?page=${page}&limit=${PAGE_SIZE}`;
  const { data, isError, isLoading } = useGetRequest<MaterialPrice[]>(url, "material-prices", { page, searchTerm });
  const queryClient = useQueryClient();
  const deleteMaterialPrice = useMutation({
    mutationFn: (id: string) => deleteApi(`material-prices/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["material-prices"] })
  });
  const materials = data?.data ?? [];

  function submitSearch(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setPage(1);
    setSearchTerm(searchInput.trim());
  }

  async function removeMaterial(number: string) {
    if (
      !(await confirmDialog({
        title: "Delete material price",
        description: "Delete this material price? This action cannot be undone."
      }))
    )
      return;
    try {
      await deleteMaterialPrice.mutateAsync(number);
      notifySuccess("Material price deleted");
    } catch {
      notifyError("Material price could not be deleted");
    }
  }

  return (
    <section className="space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold">Material Prices</h1>
          <p className="text-muted-foreground mt-1 text-sm">Materials and current unit costs</p>
        </div>
        <MaterialPriceCreateSheet />
      </header>

      <form className="flex w-full max-w-md gap-2" onSubmit={submitSearch}>
        <Input
          aria-label="Search materials"
          placeholder="Search materials"
          value={searchInput}
          onChange={(event) => setSearchInput(event.target.value)}
        />
        <Button type="submit" variant="outline" aria-label="Search">
          <Search aria-hidden="true" />
        </Button>
      </form>

      <div className="bg-background overflow-hidden">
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
              header: "Unit cost",
              accessor: "unit_cost",
              cell: (material) => formatCurrency(material.unit_cost)
            },
            {
              header: "Created at",
              accessor: "created_at",
              cell: (material) => formatTimestamp(material.created_at)
            },
            {
              header: "Updated at",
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
                    disabled={deleteMaterialPrice.isPending}
                    onClick={() => removeMaterial(material.id)}>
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
        disabled={Boolean(searchTerm)}
        onPageChange={setPage}
      />
    </section>
  );
}
