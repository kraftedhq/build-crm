import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { FeatureLayout } from "@/components/layouts/feature-layout";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import useGetRequest from "@/hooks/use-get-request";
import usePostRequest from "@/hooks/use-post-request";
import { projectAllocationSchema } from "@/lib/form-schemas";
import { notifyError, notifySuccess } from "@/lib/utils";
import type { MaterialOption, ProjectAllocationPayload, Warehouse } from "@/types";

type AllocationFormInput = z.input<typeof projectAllocationSchema>;
type AllocationFormOutput = z.output<typeof projectAllocationSchema>;
type ProjectOption = { id: string; name: string; number: string };

export function ProjectAllocationForm() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const {
    data: projectData,
    isLoading: projectsLoading,
    isError: projectsError
  } = useGetRequest<ProjectOption[]>("projects?page=1&per_page=100", "allocation-project-options", {
    queryKey: "projects"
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
  const form = useForm<AllocationFormInput, unknown, AllocationFormOutput>({
    resolver: zodResolver(projectAllocationSchema),
    defaultValues: { project_id: "", material_id: "", warehouse_id: "", quantity: 0 }
  });

  async function saveAllocation(payload: ProjectAllocationPayload) {
    try {
      await createAllocation.mutateAsync(payload);
      await queryClient.invalidateQueries({ queryKey: ["inventory"] });
      notifySuccess("Materials allocated to project");
      form.reset();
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
      <section className="space-y-5">
        {optionsError && (
          <p className="text-destructive text-sm">Projects, materials or warehouses could not be loaded.</p>
        )}
        <Form {...form}>
          <form
            noValidate
            className="grid gap-4 sm:grid-cols-2"
            onSubmit={form.handleSubmit((payload) => saveAllocation(payload))}>
            <FormField
              control={form.control}
              name="project_id"
              render={({ field }) => (
                <FormItem className="space-y-1.5">
                  <FormLabel>Project *</FormLabel>
                  <Select
                    value={field.value}
                    onValueChange={field.onChange}
                    disabled={optionsLoading || Boolean(optionsError)}>
                    <FormControl>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select project" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {(projectData?.data ?? []).map((project) => (
                        <SelectItem key={project.id} value={project.id}>
                          {project.number} · {project.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="material_id"
              render={({ field }) => (
                <FormItem className="space-y-1.5">
                  <FormLabel>Material *</FormLabel>
                  <Select
                    value={field.value}
                    onValueChange={field.onChange}
                    disabled={optionsLoading || Boolean(optionsError)}>
                    <FormControl>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select material" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {(materialData?.data ?? []).map((material) => (
                        <SelectItem key={material.id} value={material.id}>
                          {material.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="warehouse_id"
              render={({ field }) => (
                <FormItem className="space-y-1.5">
                  <FormLabel>Warehouse *</FormLabel>
                  <Select
                    value={field.value}
                    onValueChange={field.onChange}
                    disabled={optionsLoading || Boolean(optionsError)}>
                    <FormControl>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select warehouse" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {(warehouseData?.data ?? []).map((warehouse) => (
                        <SelectItem key={warehouse.id} value={warehouse.id}>
                          {warehouse.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="quantity"
              render={({ field }) => (
                <FormItem className="space-y-1.5">
                  <FormLabel>Quantity *</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      type="number"
                      min="0.01"
                      step="0.01"
                      disabled={optionsLoading || Boolean(optionsError) || createAllocation.isPending}
                      onChange={(event) => field.onChange(event.target.valueAsNumber)}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="flex gap-2 sm:col-span-2">
              <Button
                type="submit"
                disabled={
                  optionsLoading || Boolean(optionsError) || createAllocation.isPending || form.formState.isSubmitting
                }>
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
        </Form>
      </section>
    </FeatureLayout>
  );
}
