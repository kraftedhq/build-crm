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
import { Textarea } from "@/components/ui/textarea";
import useGetRequest from "@/hooks/use-get-request";
import usePostRequest from "@/hooks/use-post-request";
import { stockMovementSchema } from "@/lib/form-schemas";
import { notifyError, notifySuccess } from "@/lib/utils";
import type { MaterialOption, StockMovementPayload, Warehouse } from "@/types";

type StockMovementFormInput = z.input<typeof stockMovementSchema>;
type StockMovementFormOutput = z.output<typeof stockMovementSchema>;

export function StockMovementFormPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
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
  const recordMovement = usePostRequest({ url: "inventory/movements", queryKey: "stock-movements" });
  const form = useForm<StockMovementFormInput, unknown, StockMovementFormOutput>({
    resolver: zodResolver(stockMovementSchema)
  });

  async function saveMovement(payload: StockMovementPayload) {
    try {
      await recordMovement.mutateAsync(payload);
      await queryClient.invalidateQueries({ queryKey: ["inventory"] });
      notifySuccess("Stock movement recorded");
      form.reset();
    } catch (error) {
      notifyError(error instanceof Error ? error.message : "Stock movement could not be recorded");
    }
  }

  const formDisabled =
    materialsLoading || warehousesLoading || materialsError || warehousesError || recordMovement.isPending;

  return (
    <FeatureLayout
      icon="stock"
      title="Record stock movement"
      description="Stock out movements cannot exceed the available quantity."
      className="max-w-3xl space-y-5">
      <Form {...form}>
        <form noValidate className="grid gap-4 sm:grid-cols-2" onSubmit={form.handleSubmit(saveMovement)}>
          <FormField
            control={form.control}
            name="material_id"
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
            name="warehouse_id"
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
            name="movement_type"
            render={({ field }) => (
              <FormItem className="space-y-1.5">
                <FormLabel>Movement type *</FormLabel>
                <Select value={field.value} onValueChange={field.onChange} disabled={Boolean(formDisabled)}>
                  <FormControl>
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="IN">Stock in</SelectItem>
                    <SelectItem value="OUT">Stock out</SelectItem>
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
            name="notes"
            render={({ field }) => (
              <FormItem className="space-y-1.5 sm:col-span-2">
                <FormLabel>Notes</FormLabel>
                <FormControl>
                  <Textarea {...field} maxLength={500} className="min-h-24" disabled={Boolean(formDisabled)} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <div className="flex gap-2 sm:col-span-2">
            <Button type="submit" disabled={Boolean(formDisabled) || form.formState.isSubmitting}>
              Record movement
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate({ to: "/dashboard/inventory/stock-movement" })}>
              Cancel
            </Button>
          </div>
        </form>
      </Form>
    </FeatureLayout>
  );
}
