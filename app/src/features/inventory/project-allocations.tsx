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
import type { ProjectAllocation } from "@/types";

const PAGE_SIZE = 20;

export function ProjectAllocationsPage() {
  const [page, setPage] = useState(1);
  const { data, isLoading, isError } = useGetRequest<ProjectAllocation[]>(
    "inventory/allocations",
    "material-allocations"
  );
  const queryClient = useQueryClient();
  const allocations = data?.data ?? [];
  const visibleAllocations = allocations.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  function exportRows(rows: ProjectAllocation[], filename: string) {
    const escape = (value: unknown) => `"${String(value ?? "").replaceAll('"', '""')}"`;
    const csv = [
      ["Date", "Project", "Material", "Warehouse", "Quantity", "Status"],
      ...rows.map((item) => [
        item.allocation_date ?? "",
        item.project_name,
        item.material_name,
        item.warehouse_name,
        item.quantity,
        item.status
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
      icon="allocation"
      title="Project-based Material Allocation"
      description="Materials allocated to customer projects."
      action={
        <EntityPageActions
          createAction={
            <Button asChild>
              <Link to="/dashboard/inventory/project-allocation/create-new">
                <Plus aria-hidden="true" />
                New
              </Link>
            </Button>
          }
          onExportAll={() => exportRows(allocations, "project-allocations.csv")}
          onRefresh={() => {
            void queryClient.invalidateQueries({ queryKey: ["material-allocations"] });
            notifySuccess("Allocation list refreshed");
          }}
        />
      }>
      <div className="bg-background overflow-hidden">
        <DataTable
          data={visibleAllocations}
          isLoading={isLoading}
          isError={isError}
          loadingMessage="Loading allocations..."
          errorMessage="Could not load project allocations."
          emptyMessage="No project allocations. Allocate materials to a project to see them here."
          columns={[
            { header: "Project", accessor: "project_name", cell: (allocation) => allocation.project_name },
            { header: "Material", accessor: "material_name", cell: (allocation) => allocation.material_name },
            { header: "Warehouse", accessor: "warehouse_name", cell: (allocation) => allocation.warehouse_name },

            {
              header: "Quantity",
              accessor: "quantity",
              cell: (allocation) => Number(allocation.quantity).toLocaleString()
            },
            {
              header: "Date",
              cell: (allocation) =>
                allocation.allocation_date ? new Date(allocation.allocation_date).toLocaleDateString() : "—"
            },
            { header: "Status", accessor: "status", cell: (allocation) => allocation.status }
          ]}
          selectable
          selectionActions={(selectedRows, clearSelection) => (
            <EntitySelectionActions
              selectedRows={selectedRows}
              clearSelection={clearSelection}
              onExport={(rows) => exportRows(rows, "selected-project-allocations.csv")}
            />
          )}
        />
      </div>
      <DataPagination
        page={page}
        pageSize={PAGE_SIZE}
        totalCount={allocations.length}
        itemLabel="allocations"
        disabled={isLoading}
        onPageChange={setPage}
      />
    </FeatureLayout>
  );
}
