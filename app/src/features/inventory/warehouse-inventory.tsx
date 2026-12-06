import { type SubmitEvent, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate, useParams } from "@tanstack/react-router";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { useConfirmDialog } from "@/components/confirm-dialog";
import { DataPagination } from "@/components/data-pagination";
import { FeatureLayout } from "@/components/layouts/feature-layout";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import useGetRequest from "@/hooks/use-get-request";
import usePatchRequest from "@/hooks/use-patch-request";
import usePostRequest from "@/hooks/use-post-request";
import { notifyError, notifySuccess } from "@/lib/utils";
import { deleteApi } from "@/services/api-service";
import type { InventoryItem, InventoryPayload, MaterialOption, Warehouse } from "@/types";

const PAGE_SIZE = 20;

export function WarehouseInventoryPage() {
  const confirmDialog = useConfirmDialog();
  const [page, setPage] = useState(1);
  const { data, isLoading, isError } = useGetRequest<InventoryItem[]>("inventory", "inventory");
  const queryClient = useQueryClient();
  const deleteItem = useMutation({
    mutationFn: (id: string) => deleteApi(`inventory/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["inventory"] })
  });
  const items = data?.data ?? [];
  const visibleItems = items.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  async function removeItem(item: InventoryItem) {
    if (
      !(await confirmDialog({
        title: "Delete inventory record",
        description: `Delete the ${item.material_name} inventory record?`
      }))
    )
      return;
    try {
      await deleteItem.mutateAsync(item.id);
      notifySuccess("Inventory item deleted");
    } catch {
      notifyError("Inventory item could not be deleted");
    }
  }

  return (
    <FeatureLayout
      icon="inventory"
      title="Warehouse Inventory"
      description="Track material quantities and reorder levels."
      action={
        <Button asChild>
          <Link to="/dashboard/inventory/warehouse/create-new">
            <Plus aria-hidden="true" />
            Add inventory item
          </Link>
        </Button>
      }>
      <section className="space-y-5">
        <div className="bg-background overflow-hidden">
          <DataTable
            data={visibleItems}
            isLoading={isLoading}
            isError={isError}
            loadingMessage="Loading inventory..."
            errorMessage="Could not load inventory."
            emptyMessage="No inventory items. Add an item to start tracking stock."
            columns={[
              { header: "Material", accessor: "material_name", cell: (item) => item.material_name || "—" },
              { header: "Warehouse", accessor: "warehouse_name", cell: (item) => item.warehouse_name || "—" },
              { header: "Quantity", accessor: "quantity", cell: (item) => Number(item.quantity).toLocaleString() },
              {
                header: "Reorder level",
                accessor: "reorder_level",
                cell: (item) => Number(item.reorder_level).toLocaleString()
              },
              {
                header: "Status",
                accessor: "low_stock",
                cell: (item) => (
                  <span className={item.low_stock ? "text-destructive font-medium" : "text-emerald-700"}>
                    {item.low_stock ? "Low stock" : "In stock"}
                  </span>
                )
              },
              {
                header: <span className="block text-right">Actions</span>,
                className: "text-right",
                cell: (item) => (
                  <div className="flex justify-end gap-1">
                    <Button asChild size="icon-sm" variant="ghost" aria-label={`Edit ${item.material_name} inventory`}>
                      <Link to="/dashboard/inventory/warehouse/edit/$id" params={{ id: item.id }}>
                        <Pencil aria-hidden="true" />
                      </Link>
                    </Button>
                    <Button
                      size="icon-sm"
                      variant="ghost"
                      aria-label={`Delete ${item.material_name} inventory`}
                      disabled={deleteItem.isPending}
                      onClick={() => removeItem(item)}>
                      <Trash2 aria-hidden="true" />
                    </Button>
                  </div>
                )
              }
            ]}
          />
        </div>
        {items.length > 0 && (
          <DataPagination
            page={page}
            pageSize={PAGE_SIZE}
            totalCount={items.length}
            itemLabel="inventory records"
            onPageChange={setPage}
          />
        )}
      </section>
    </FeatureLayout>
  );
}

export function InventoryItemFormPage({ id }: { id?: string }) {
  const editing = Boolean(id);
  const navigate = useNavigate();
  const {
    data: itemData,
    isLoading: itemLoading,
    isError: itemError
  } = useGetRequest<InventoryItem>(id ? `inventory/${id}` : "", `inventory-item-${id}`, {
    id,
    enabled: editing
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

  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const payload: InventoryPayload = {
      material_number: String(formData.get("material_number") ?? ""),
      warehouse_number: String(formData.get("warehouse_number") ?? ""),
      quantity: Number(formData.get("quantity")),
      reorder_level: Number(formData.get("reorder_level"))
    };
    void saveItem(payload);
  }

  async function saveItem(payload: InventoryPayload) {
    try {
      if (id) {
        await updateItem.mutateAsync(payload);
        notifySuccess("Inventory item updated");
      } else {
        await createItem.mutateAsync(payload);
        notifySuccess("Inventory item created");
      }
      await navigate({ to: "/dashboard/inventory/warehouse" });
    } catch (error) {
      notifyError(error instanceof Error ? error.message : "Inventory item could not be saved");
    }
  }

  if (editing && itemLoading) return <p className="text-muted-foreground text-sm">Loading inventory item...</p>;
  if (editing && (itemError || !itemData?.data))
    return <p className="text-destructive text-sm">Could not load this inventory item.</p>;

  const item = itemData?.data;
  const formDisabled =
    materialsLoading ||
    warehousesLoading ||
    materialsError ||
    warehousesError ||
    createItem.isPending ||
    updateItem.isPending;
  return (
    <section className="max-w-3xl space-y-5">
      <header>
        <h1 className="text-xl font-semibold">{editing ? "Edit inventory item" : "Add inventory item"}</h1>
      </header>
      {(materialsError || warehousesError) && (
        <p className="text-destructive text-sm">Materials or warehouses could not be loaded.</p>
      )}
      <form key={id ?? "new-inventory-item"} className="grid gap-4 sm:grid-cols-2" onSubmit={submit}>
        <div className="space-y-1.5">
          <Label htmlFor="material_number">
            Material <span className="text-destructive">*</span>
          </Label>
          <Select name="material_number" required defaultValue={item?.material_number}>
            <SelectTrigger id="material_number" className="w-full">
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
          <Label htmlFor="warehouse_number">
            Warehouse <span className="text-destructive">*</span>
          </Label>
          <Select name="warehouse_number" required defaultValue={item?.warehouse_number}>
            <SelectTrigger id="warehouse_number" className="w-full">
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
            {editing ? "Quantity" : "Opening quantity"} <span className="text-destructive">*</span>
          </Label>
          <Input
            id="quantity"
            name="quantity"
            type="number"
            required
            min="0"
            step="0.01"
            defaultValue={item?.quantity ?? 0}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="reorder_level">
            Reorder level <span className="text-destructive">*</span>
          </Label>
          <Input
            id="reorder_level"
            name="reorder_level"
            type="number"
            required
            min="0"
            step="0.01"
            defaultValue={item?.reorder_level ?? 0}
          />
        </div>
        <div className="flex items-end gap-2 sm:col-span-2">
          <Button type="submit" disabled={Boolean(formDisabled)}>
            {editing ? "Save changes" : "Create inventory item"}
          </Button>
          <Button type="button" variant="outline" onClick={() => navigate({ to: "/dashboard/inventory/warehouse" })}>
            Cancel
          </Button>
        </div>
      </form>
    </section>
  );
}

export function InventoryItemEditPage() {
  const { id } = useParams({ from: "/dashboard/inventory/warehouse/edit/$id" });
  return <InventoryItemFormPage id={id} />;
}
