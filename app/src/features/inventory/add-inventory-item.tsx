import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate, useParams } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { FeatureLayout } from "@/components/layouts/feature-layout";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import useGetRequest from "@/hooks/use-get-request";
import usePatchRequest from "@/hooks/use-patch-request";
import usePostRequest from "@/hooks/use-post-request";
import { inventorySchema } from "@/lib/form-schemas";
import { notifyError, notifySuccess } from "@/lib/utils";
import type { InventoryItem, InventoryPayload, MaterialOption, Warehouse } from "@/types";

type InventoryFormInput = z.input<typeof inventorySchema>;
type InventoryFormOutput = z.output<typeof inventorySchema>;

export function InventoryItemFormPage({ id }: { id?: string }) {
  const editing = Boolean(id);
  const navigate = useNavigate();
  const {
    data: itemData,
    isLoading: itemLoading,
    isError: itemError
  } = useGetRequest<InventoryItem>(id ? `inventory/${id}` : "", `inventory-item-${id}`, {
    id,
    enabled: editing,
    queryKey: "data"
  });
  const {
    data: materialData,
    isLoading: materialsLoading,
    isError: materialsError
  } = useGetRequest<MaterialOption[]>("material-prices", "inventory-material-options");
  const {
    data: warehouseData,
    isLoading: warehousesLoading,
    isError: warehousesError
  } = useGetRequest<Warehouse[]>("inventory/warehouses", "warehouses");
  const createItem = usePostRequest({ url: "inventory/items", queryKey: "inventory" });
  const updateItem = usePatchRequest<InventoryPayload>({ url: `inventory/${id}`, queryKey: "inventory" });
  const form = useForm<InventoryFormInput, unknown, InventoryFormOutput>({
    resolver: zodResolver(inventorySchema),
    defaultValues: { material_number: "", warehouse_number: "", quantity: 0, reorder_level: 0 }
  });

  useEffect(() => {
    const item = itemData?.data;
    if (item) {
      form.reset({
        material_number: item.material_number,
        warehouse_number: item.warehouse_number,
        quantity: item.quantity,
        reorder_level: item.reorder_level
      });
    }
  }, [form, itemData]);

  async function saveItem(payload: InventoryPayload) {
    try {
      if (id) {
        await updateItem.mutateAsync(payload);
        notifySuccess("Inventory item updated");
      } else {
        await createItem.mutateAsync(payload);
        notifySuccess("Inventory item created");
      }
      form.reset();
    } catch (error) {
      notifyError(error instanceof Error ? error.message : "Inventory item could not be saved");
    }
  }

  if (editing && itemLoading) return <p className="text-muted-foreground text-sm">Loading inventory item...</p>;
  if (editing && (itemError || !itemData?.data))
    return <p className="text-destructive text-sm">Could not load this inventory item.</p>;

  const formDisabled =
    materialsLoading ||
    warehousesLoading ||
    materialsError ||
    warehousesError ||
    createItem.isPending ||
    updateItem.isPending;

  return (
    <FeatureLayout
      icon="inventory"
      title={editing ? "Edit inventory item" : "Add inventory item"}
      description="Track material quantities and reorder levels."
      className="max-w-3xl space-y-5">
      {(materialsError || warehousesError) && (
        <p className="text-destructive text-sm">Materials or warehouses could not be loaded.</p>
      )}
      <Form {...form}>
        <form
          key={id ?? "new-inventory-item"}
          noValidate
          className="grid gap-4 sm:grid-cols-2"
          onSubmit={form.handleSubmit(saveItem)}>
          <FormField
            control={form.control}
            name="material_number"
            render={({ field }) => (
              <FormItem className="space-y-1.5">
                <FormLabel>Material *</FormLabel>
                <Select value={field.value} onValueChange={field.onChange} disabled={Boolean(formDisabled)}>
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
            name="warehouse_number"
            render={({ field }) => (
              <FormItem className="space-y-1.5">
                <FormLabel>Warehouse *</FormLabel>
                <Select value={field.value} onValueChange={field.onChange} disabled={Boolean(formDisabled)}>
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
                <FormLabel>{editing ? "Quantity" : "Opening quantity"} *</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    type="number"
                    min="0"
                    step="0.01"
                    disabled={Boolean(formDisabled)}
                    onChange={(event) => field.onChange(event.target.valueAsNumber)}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="reorder_level"
            render={({ field }) => (
              <FormItem className="space-y-1.5">
                <FormLabel>Reorder level *</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    type="number"
                    min="0"
                    step="0.01"
                    disabled={Boolean(formDisabled)}
                    onChange={(event) => field.onChange(event.target.valueAsNumber)}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <div className="flex gap-2 sm:col-span-2">
            <Button type="submit" disabled={Boolean(formDisabled) || form.formState.isSubmitting}>
              {editing ? "Save changes" : "Create inventory item"}
            </Button>
            <Button type="button" variant="outline" onClick={() => navigate({ to: "/dashboard/inventory/warehouse" })}>
              Cancel
            </Button>
          </div>
        </form>
      </Form>
    </FeatureLayout>
  );
}

export function InventoryItemEditPage() {
  const { id } = useParams({ from: "/dashboard/inventory/warehouse/edit/$id" });
  return <InventoryItemFormPage id={id} />;
}
