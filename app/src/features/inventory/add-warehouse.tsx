import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { useNavigate, useParams } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { FeatureLayout } from "@/components/layouts/feature-layout";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import useGetRequest from "@/hooks/use-get-request";
import usePatchRequest from "@/hooks/use-patch-request";
import usePostRequest from "@/hooks/use-post-request";
import { warehouseSchema } from "@/lib/form-schemas";
import { notifyError, notifySuccess } from "@/lib/utils";
import type { Warehouse, WarehousePayload } from "@/types";

export function WarehouseFormPage({ id }: { id?: string }) {
  const editing = Boolean(id);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data, isLoading, isError } = useGetRequest<Warehouse>(id ? `warehouses/${id}` : "", `warehouse-${id}`, {
    id,
    enabled: editing,
    queryKey: "warehouse"
  });
  const createWarehouse = usePostRequest({ url: "warehouses", queryKey: "warehouses" });
  const updateWarehouse = usePatchRequest<WarehousePayload>({
    url: `warehouses/${id}`,
    queryKey: "warehouses"
  });
  const form = useForm<z.input<typeof warehouseSchema>, unknown, z.output<typeof warehouseSchema>>({
    resolver: zodResolver(warehouseSchema),
    defaultValues: { name: "", location: "", total_square_metres: 0 }
  });

  useEffect(() => {
    const warehouse = data?.data;
    if (warehouse)
      form.reset({
        name: warehouse.name ?? "",
        location: warehouse.location ?? "",
        total_square_metres: warehouse.total_square_metres ?? 0
      });
  }, [data, form]);

  async function saveWarehouse(payload: WarehousePayload) {
    try {
      if (id) {
        await updateWarehouse.mutateAsync(payload);
        await queryClient.invalidateQueries({ queryKey: [`warehouse-${id}`] });
        notifySuccess("Warehouse updated");
      } else {
        await createWarehouse.mutateAsync(payload);
        notifySuccess("Warehouse created");
      }
      form.reset();
    } catch (error) {
      notifyError(error instanceof Error ? error.message : "Warehouse could not be saved");
    }
  }

  if (editing && isLoading) return <p className="text-muted-foreground text-sm">Loading warehouse...</p>;
  if (editing && (isError || !data?.data))
    return <p className="text-destructive text-sm">Could not load this warehouse.</p>;

  return (
    <FeatureLayout
      icon="warehouses"
      title={editing ? "Edit warehouse" : "Add warehouse"}
      description="Warehouse location and storage capacity details."
      className="max-w-3xl space-y-5">
      <Form {...form}>
        <form
          key={id ?? "new-warehouse"}
          noValidate
          className="grid gap-4 sm:grid-cols-2"
          onSubmit={form.handleSubmit(saveWarehouse)}>
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem className="space-y-1.5">
                <FormLabel>Name *</FormLabel>
                <FormControl>
                  <Input {...field} maxLength={100} disabled={form.formState.isSubmitting} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="location"
            render={({ field }) => (
              <FormItem className="space-y-1.5">
                <FormLabel>Location</FormLabel>
                <FormControl>
                  <Input {...field} disabled={form.formState.isSubmitting} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="total_square_metres"
            render={({ field }) => (
              <FormItem className="space-y-1.5">
                <FormLabel>Total square metres</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    type="number"
                    min="0"
                    step="any"
                    disabled={form.formState.isSubmitting}
                    onChange={(event) => field.onChange(event.target.valueAsNumber)}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <div className="flex gap-2 sm:col-span-2">
            <Button type="submit" disabled={form.formState.isSubmitting}>
              {editing ? "Save changes" : "Create warehouse"}
            </Button>
            <Button type="button" variant="outline" onClick={() => navigate({ to: "/dashboard/inventory/warehouses" })}>
              Cancel
            </Button>
          </div>
        </form>
      </Form>
    </FeatureLayout>
  );
}

export function WarehouseEditRoutePage() {
  const { id } = useParams({ from: "/dashboard/inventory/warehouses/edit/$id" });
  return <WarehouseFormPage id={id} />;
}
