import type { SubmitEvent } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { FeatureLayout } from "@/components/layouts/feature-layout";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import useGetRequest from "@/hooks/use-get-request";
import usePostRequest from "@/hooks/use-post-request";
import { notifyError, notifySuccess } from "@/lib/utils";
import type { MaterialOption, ProjectAllocation, ProjectAllocationPayload, QuotationOption, Warehouse } from "@/types";

export function ProjectAllocationsPage() {
  const { data, isLoading, isError } = useGetRequest<ProjectAllocation[]>(
    "inventory/allocations",
    "material-allocations"
  );
  const allocations = data?.data ?? [];

  return (
    <FeatureLayout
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

export function ProjectAllocationFormPage() {
  const navigate = useNavigate();
  const {
    data: projectData,
    isLoading: projectsLoading,
    isError: projectsError
  } = useGetRequest<QuotationOption[]>("quotations?page=1&limit=100", "allocation-project-options");
  const {
    data: materialData,
    isLoading: materialsLoading,
    isError: materialsError
  } = useGetRequest<MaterialOption[]>("material-prices?page=1&per_page=100", "inventory-material-options");
  const {
    data: warehouseData,
    isLoading: warehousesLoading,
    isError: warehousesError
  } = useGetRequest<Warehouse[]>("inventory/warehouses", "warehouses");
  const createAllocation = usePostRequest({ url: "inventory/allocations", queryKey: "material-allocations" });

  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const payload: ProjectAllocationPayload = {
      project_number: String(formData.get("project_number") ?? ""),
      material_number: String(formData.get("material_number") ?? ""),
      warehouse_number: String(formData.get("warehouse_number") ?? ""),
      quantity: Number(formData.get("quantity"))
    };
    void saveAllocation(payload);
  }

  async function saveAllocation(payload: ProjectAllocationPayload) {
    try {
      await createAllocation.mutateAsync(payload);
      notifySuccess("Materials allocated to project");
      await navigate({ to: "/dashboard/inventory/project-allocation" });
    } catch (error) {
      notifyError(error instanceof Error ? error.message : "Materials could not be allocated");
    }
  }

  const optionsLoading = projectsLoading || materialsLoading || warehousesLoading;
  const optionsError = projectsError || materialsError || warehousesError;
  return (
    <FeatureLayout
      title="Allocate materials to project"
      description="Allocation reduces the selected warehouse’s available stock."
      className="max-w-3xl space-y-5">
      <section className="max-w-3xl space-y-5">
        <header>
          <h1 className="text-xl font-semibold">Allocate materials to project</h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Allocation reduces the selected warehouse’s available stock.
          </p>
        </header>
        {optionsError && (
          <p className="text-destructive text-sm">Projects, materials or warehouses could not be loaded.</p>
        )}
        <form className="grid gap-4 sm:grid-cols-2" onSubmit={submit}>
          <div className="space-y-1.5">
            <Label htmlFor="project_number">
              Project / quotation <span className="text-destructive">*</span>
            </Label>
            <Select name="project_number" required>
              <SelectTrigger id="project_number" className="w-full">
                <SelectValue placeholder="Select project" />
              </SelectTrigger>
              <SelectContent>
                {(projectData?.data ?? []).map((project) => (
                  <SelectItem key={project.number} value={project.number}>
                    {project.generated_quotation_number || project.number}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="material_number">
              Material <span className="text-destructive">*</span>
            </Label>
            <Select name="material_number" required>
              <SelectTrigger id="material_number" className="w-full">
                <SelectValue placeholder="Select material" />
              </SelectTrigger>
              <SelectContent>
                {(materialData?.data ?? []).map((material) => (
                  <SelectItem key={material.number} value={material.number}>
                    {material.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="warehouse_number">
              Warehouse <span className="text-destructive">*</span>
            </Label>
            <Select name="warehouse_number" required>
              <SelectTrigger id="warehouse_number" className="w-full">
                <SelectValue placeholder="Select warehouse" />
              </SelectTrigger>
              <SelectContent>
                {(warehouseData?.data ?? []).map((warehouse) => (
                  <SelectItem key={warehouse.number} value={warehouse.number}>
                    {warehouse.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="quantity">
              Quantity <span className="text-destructive">*</span>
            </Label>
            <Input id="quantity" name="quantity" type="number" required min="0.01" step="0.01" />
          </div>
          <div className="flex items-end gap-2 sm:col-span-2">
            <Button type="submit" disabled={optionsLoading || Boolean(optionsError) || createAllocation.isPending}>
              Allocate materials
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate({ to: "/dashboard/inventory/project-allocation" })}>
              Cancel
            </Button>
          </div>
        </form>
      </section>
    </FeatureLayout>
  );
}
