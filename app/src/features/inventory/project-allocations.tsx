import { Link } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { FeatureLayout } from "@/components/layouts/feature-layout";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import useGetRequest from "@/hooks/use-get-request";
import type { ProjectAllocation } from "@/types";

export function ProjectAllocationsPage() {
  const { data, isLoading, isError } = useGetRequest<ProjectAllocation[]>(
    "inventory/allocations",
    "material-allocations"
  );
  const allocations = data?.data ?? [];

  return (
    <FeatureLayout
      icon="allocation"
      title="Project-based Material Allocation"
      description="Materials allocated to customer projects."
      action={
        <Button asChild>
          <Link to="/dashboard/inventory/project-allocation/create-new">
            <Plus aria-hidden="true" />
            Allocate materials
          </Link>
        </Button>
      }>
      <div className="bg-background overflow-hidden">
        <DataTable
          data={allocations}
          isLoading={isLoading}
          isError={isError}
          loadingMessage="Loading allocations..."
          errorMessage="Could not load project allocations."
          emptyMessage="No project allocations. Allocate materials to a project to see them here."
          columns={[
            {
              header: "Date",
              cell: (allocation) =>
                allocation.allocation_date ? new Date(allocation.allocation_date).toLocaleDateString() : "—"
            },
            { header: "Project", accessor: "project_number", cell: (allocation) => allocation.project_number },
            { header: "Material", accessor: "material_name", cell: (allocation) => allocation.material_name },
            { header: "Warehouse", accessor: "warehouse_name", cell: (allocation) => allocation.warehouse_name },
            {
              header: "Quantity",
              accessor: "quantity",
              cell: (allocation) => Number(allocation.quantity).toLocaleString()
            },
            { header: "Status", accessor: "status", cell: (allocation) => allocation.status }
          ]}
        />
      </div>
      <p className="text-muted-foreground text-sm">{data?.total ?? allocations.length} allocations</p>
    </FeatureLayout>
  );
}
