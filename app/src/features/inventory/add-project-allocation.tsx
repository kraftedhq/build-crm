import type { SubmitEvent } from "react";
import { useNavigate } from "@tanstack/react-router";
import { FeatureLayout } from "@/components/layouts/feature-layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import useGetRequest from "@/hooks/use-get-request";
import usePostRequest from "@/hooks/use-post-request";
import { notifyError, notifySuccess } from "@/lib/utils";
import type { MaterialOption, ProjectAllocationPayload, QuotationOption, Warehouse } from "@/types";

export function ProjectAllocationForm() {
  const navigate = useNavigate();
  const {
    data: projectData,
    isLoading: projectsLoading,
    isError: projectsError
  } = useGetRequest<QuotationOption[]>("quotations?page=1&per_page=100", "allocation-project-options", {
    responseKey: "quotations"
  });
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
      project_id: String(formData.get("project_id") ?? ""),
      material_id: String(formData.get("material_id") ?? ""),
      warehouse_id: String(formData.get("warehouse_id") ?? ""),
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
      icon="allocation"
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
            <Label htmlFor="project_id">
              Project / quotation <span className="text-destructive">*</span>
            </Label>
            <Select name="project_id" required>
              <SelectTrigger id="project_id" className="w-full">
                <SelectValue placeholder="Select project" />
              </SelectTrigger>
              <SelectContent>
                {(projectData?.data ?? []).map((project) => (
                  <SelectItem key={project.id} value={project.id}>
                    {project.generated_quotation_number || project.quotation_number || project.id}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="material_id">
              Material <span className="text-destructive">*</span>
            </Label>
            <Select name="material_id" required>
              <SelectTrigger id="material_id" className="w-full">
                <SelectValue placeholder="Select material" />
              </SelectTrigger>
              <SelectContent>
                {(materialData?.data ?? []).map((material) => (
                  <SelectItem key={material.id} value={material.id}>
                    {material.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="warehouse_id">
              Warehouse <span className="text-destructive">*</span>
            </Label>
            <Select name="warehouse_id" required>
              <SelectTrigger id="warehouse_id" className="w-full">
                <SelectValue placeholder="Select warehouse" />
              </SelectTrigger>
              <SelectContent>
                {(warehouseData?.data ?? []).map((warehouse) => (
                  <SelectItem key={warehouse.id} value={warehouse.id}>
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
