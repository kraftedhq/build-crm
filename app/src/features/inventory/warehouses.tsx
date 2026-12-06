import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate, useParams } from "@tanstack/react-router";
import { Eye, Pencil, Plus, Trash2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useConfirmDialog } from "@/components/confirm-dialog";
import { FeatureLayout } from "@/components/layouts/feature-layout";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import useGetRequest from "@/hooks/use-get-request";
import usePatchRequest from "@/hooks/use-patch-request";
import usePostRequest from "@/hooks/use-post-request";
import { warehouseSchema } from "@/lib/form-schemas";
import { notifyError, notifySuccess } from "@/lib/utils";
import { deleteApi } from "@/services/api-service";
import type { Warehouse, WarehouseDetailsResponse, WarehousePayload } from "@/types";

export function WarehousesPage() {
  const confirmDialog = useConfirmDialog();
  const { data, isLoading, isError } = useGetRequest<Warehouse[]>("inventory/warehouses", "warehouses");
  const queryClient = useQueryClient();
  const deleteWarehouse = useMutation({
    mutationFn: (id: string) => deleteApi(`inventory/warehouses/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["warehouses"] })
  });
  const warehouses = data?.data ?? [];

  async function removeWarehouse(warehouse: Warehouse) {
    if (!(await confirmDialog({ title: "Delete warehouse", description: `Delete warehouse "${warehouse.name}"?` })))
      return;

    try {
      await deleteWarehouse.mutateAsync(warehouse.id);
      notifySuccess("Warehouse deleted");
    } catch (error) {
      notifyError(error instanceof Error ? error.message : "Warehouse could not be deleted");
    }
  }

  return (
    <FeatureLayout
      icon="warehouses"
      title="Warehouses"
      description="Manage warehouse locations and capacity."
      action={
        <Button asChild>
          <Link to="/dashboard/inventory/warehouses/create-new">
            <Plus aria-hidden="true" />
            Add warehouse
          </Link>
        </Button>
      }>
      <div className="bg-background overflow-hidden">
        <DataTable
          data={warehouses}
          isLoading={isLoading}
          isError={isError}
          loadingMessage="Loading warehouses..."
          errorMessage="Could not load warehouses."
          emptyMessage="No warehouses found. Add a warehouse before creating inventory items."
          columns={[
            { header: "Name", accessor: "name", cell: (warehouse) => warehouse.name },
            { header: "Location", accessor: "location", cell: (warehouse) => warehouse.location || "—" },
            {
              header: "Total area",
              accessor: "total_square_metres",
              cell: (warehouse) => `${Number(warehouse.total_square_metres || 0).toLocaleString()} m²`
            },
            {
              header: <span className="block text-right">Actions</span>,
              className: "text-right",
              cell: (warehouse) => (
                <div className="flex justify-end gap-1">
                  <Button asChild size="icon-sm" variant="ghost" aria-label={`View ${warehouse.name}`}>
                    <Link to="/dashboard/inventory/warehouses/$id" params={{ id: warehouse.id }}>
                      <Eye aria-hidden="true" />
                    </Link>
                  </Button>
                  <Button asChild size="icon-sm" variant="ghost" aria-label={`Edit ${warehouse.name}`}>
                    <Link to="/dashboard/inventory/warehouses/edit/$id" params={{ id: warehouse.id }}>
                      <Pencil aria-hidden="true" />
                    </Link>
                  </Button>
                  <Button
                    size="icon-sm"
                    variant="ghost"
                    aria-label={`Delete ${warehouse.name}`}
                    disabled={deleteWarehouse.isPending}
                    onClick={() => removeWarehouse(warehouse)}>
                    <Trash2 aria-hidden="true" />
                  </Button>
                </div>
              )
            }
          ]}
        />
      </div>
    </FeatureLayout>
  );
}

export function WarehouseFormPage({ id }: { id?: string }) {
  const editing = Boolean(id);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data, isLoading, isError } = useGetRequest<WarehouseDetailsResponse>(
    id ? `inventory/warehouses/${id}` : "",
    `warehouse-${id}`,
    { id, enabled: editing }
  );
  const createWarehouse = usePostRequest({ url: "inventory/warehouses", queryKey: "warehouses" });
  const updateWarehouse = usePatchRequest<WarehousePayload>({
    url: `inventory/warehouses/${id}`,
    queryKey: "warehouses"
  });
  const form = useForm<z.input<typeof warehouseSchema>, unknown, z.output<typeof warehouseSchema>>({
    resolver: zodResolver(warehouseSchema),
    defaultValues: { name: "", location: "", total_square_metres: 0 }
  });

  useEffect(() => {
    const warehouse = data?.data?.warehouse;
    if (warehouse)
      form.reset({
        name: warehouse.name ?? "",
        location: warehouse.location ?? "",
        total_square_metres: warehouse.total_square_metres ?? 0
      });
  }, [data, form]);

  function submit(data: WarehousePayload) {
    void saveWarehouse(data);
  }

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
      await navigate({ to: "/dashboard/inventory/warehouses" });
    } catch (error) {
      notifyError(error instanceof Error ? error.message : "Warehouse could not be saved");
    }
  }

  if (editing && isLoading) return <p className="text-muted-foreground text-sm">Loading warehouse...</p>;
  if (editing && (isError || !data?.data?.warehouse))
    return <p className="text-destructive text-sm">Could not load this warehouse.</p>;

  return (
    <FeatureLayout
      icon="warehouses"
      title={editing ? "Edit warehouse" : "Add warehouse"}
      className="max-w-3xl space-y-5">
      <form key={id ?? "new-warehouse"} className="grid gap-4 sm:grid-cols-2" onSubmit={form.handleSubmit(submit)}>
        <div className="space-y-1.5">
          <Label htmlFor="name">
            Name <span className="text-destructive">*</span>
          </Label>
          <Input id="name" {...form.register("name")} required maxLength={100} disabled={form.formState.isSubmitting} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="location">Location</Label>
          <Input id="location" {...form.register("location")} disabled={form.formState.isSubmitting} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="total_square_metres">Total square metres</Label>
          <Input
            id="total_square_metres"
            {...form.register("total_square_metres", { valueAsNumber: true })}
            type="number"
            min="0"
            step="any"
            disabled={form.formState.isSubmitting}
          />
        </div>
        <div className="flex items-end gap-2 sm:col-span-2">
          <Button type="submit" disabled={form.formState.isSubmitting}>
            {editing ? "Save changes" : "Create warehouse"}
          </Button>
          <Button type="button" variant="outline" onClick={() => navigate({ to: "/dashboard/inventory/warehouses" })}>
            Cancel
          </Button>
        </div>
      </form>
    </FeatureLayout>
  );
}

export function WarehouseEditRoutePage() {
  const { id } = useParams({ from: "/dashboard/inventory/warehouses/edit/$id" });
  return <WarehouseFormPage id={id} />;
}

export function WarehouseDetailsPage() {
  const { id } = useParams({ from: "/dashboard/inventory/warehouses/$id" });
  const { data, isLoading, isError } = useGetRequest<WarehouseDetailsResponse>(
    `inventory/warehouses/${id}`,
    `warehouse-${id}`,
    { id }
  );
  const warehouse = data?.data?.warehouse;

  if (isLoading) return <p className="text-muted-foreground text-sm">Loading warehouse...</p>;
  if (isError || !warehouse) return <p className="text-destructive text-sm">Could not load this warehouse.</p>;

  return (
    <FeatureLayout
      icon="warehouses"
      title={warehouse.name}
      description="Warehouse"
      action={
        <Button asChild variant="outline">
          <Link to="/dashboard/inventory/warehouses/edit/$id" params={{ id }}>
            Edit warehouse
          </Link>
        </Button>
      }>
      <dl className="grid gap-5 border-t py-5 sm:grid-cols-2 lg:grid-cols-3">
        <div>
          <dt className="text-muted-foreground text-sm">Location</dt>
          <dd className="mt-1 text-sm font-medium">{warehouse.location || "—"}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground text-sm">Total area</dt>
          <dd className="mt-1 text-sm font-medium">{Number(warehouse.total_square_metres || 0).toLocaleString()} m²</dd>
        </div>
        <div>
          <dt className="text-muted-foreground text-sm">Inventory item types</dt>
          <dd className="mt-1 text-sm font-medium">{data?.data?.inventory_item_count ?? 0}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground text-sm">Total stock quantity</dt>
          <dd className="mt-1 text-sm font-medium">{Number(data?.data?.total_stock_quantity ?? 0).toLocaleString()}</dd>
        </div>
      </dl>
    </FeatureLayout>
  );
}
