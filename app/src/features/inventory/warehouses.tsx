import type { SubmitEvent } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate, useParams } from "@tanstack/react-router";
import { Eye, Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import useGetRequest from "@/hooks/use-get-request";
import usePatchRequest from "@/hooks/use-patch-request";
import usePostRequest from "@/hooks/use-post-request";
import { notifyError, notifySuccess } from "@/lib/utils";
import { deleteApi } from "@/services/api-service";
import type { Warehouse, WarehouseDetailsResponse, WarehousePayload } from "@/types";

export function WarehousesPage() {
  const { data, isLoading, isError } = useGetRequest<Warehouse[]>("inventory/warehouses", "warehouses");
  const queryClient = useQueryClient();
  const deleteWarehouse = useMutation({
    mutationFn: (number: string) => deleteApi(`inventory/warehouses/${number}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["warehouses"] })
  });
  const warehouses = data?.data ?? [];

  async function removeWarehouse(warehouse: Warehouse) {
    if (!window.confirm(`Delete warehouse "${warehouse.name}"?`)) return;
    try {
      await deleteWarehouse.mutateAsync(warehouse.number);
      notifySuccess("Warehouse deleted");
    } catch (error) {
      notifyError(error instanceof Error ? error.message : "Warehouse could not be deleted");
    }
  }

  return (
    <section className="space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold">Warehouses</h1>
          <p className="text-muted-foreground mt-1 text-sm">Manage warehouse locations and capacity.</p>
        </div>
        <Button asChild>
          <Link to="/dashboard/inventory/warehouses/create-new">
            <Plus aria-hidden="true" />
            Add warehouse
          </Link>
        </Button>
      </header>
      <div className="bg-background overflow-hidden rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Location</TableHead>
              <TableHead>Total area</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading && (
              <TableRow>
                <TableCell colSpan={4} className="text-muted-foreground h-24 text-center">
                  Loading warehouses...
                </TableCell>
              </TableRow>
            )}
            {isError && (
              <TableRow>
                <TableCell colSpan={4} className="text-destructive h-24 text-center">
                  Could not load warehouses.
                </TableCell>
              </TableRow>
            )}
            {!isLoading && !isError && warehouses.length === 0 && (
              <TableRow>
                <TableCell colSpan={4} className="text-muted-foreground h-24 text-center">
                  No warehouses found. Add a warehouse before creating inventory items.
                </TableCell>
              </TableRow>
            )}
            {!isError &&
              warehouses.map((warehouse) => (
                <TableRow key={warehouse.number}>
                  <TableCell className="font-medium">{warehouse.name}</TableCell>
                  <TableCell>{warehouse.location || "—"}</TableCell>
                  <TableCell>{Number(warehouse.total_square_metres || 0).toLocaleString()} m²</TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-1">
                      <Button asChild size="icon-sm" variant="ghost" aria-label={`View ${warehouse.name}`}>
                        <Link to="/dashboard/inventory/warehouses/$number" params={{ number: warehouse.number }}>
                          <Eye aria-hidden="true" />
                        </Link>
                      </Button>
                      <Button asChild size="icon-sm" variant="ghost" aria-label={`Edit ${warehouse.name}`}>
                        <Link to="/dashboard/inventory/warehouses/edit/$number" params={{ number: warehouse.number }}>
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
                  </TableCell>
                </TableRow>
              ))}
          </TableBody>
        </Table>
      </div>
      <p className="text-muted-foreground text-sm">{data?.total ?? warehouses.length} warehouses</p>
    </section>
  );
}

export function WarehouseFormPage({ number }: { number?: string }) {
  const editing = Boolean(number);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data, isLoading, isError } = useGetRequest<WarehouseDetailsResponse>(
    number ? `inventory/warehouses/${number}` : "",
    `warehouse-${number}`,
    { number, enabled: editing }
  );
  const createWarehouse = usePostRequest({ url: "inventory/warehouses", queryKey: "warehouses" });
  const updateWarehouse = usePatchRequest<WarehousePayload>({
    url: `inventory/warehouses/${number}`,
    queryKey: "warehouses"
  });

  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const payload = {
      name: String(formData.get("name") ?? "").trim(),
      location: String(formData.get("location") ?? "").trim(),
      total_square_metres: Number(formData.get("total_square_metres") || 0)
    };
    void saveWarehouse(payload);
  }

  async function saveWarehouse(payload: WarehousePayload) {
    try {
      if (number) {
        await updateWarehouse.mutateAsync(payload);
        await queryClient.invalidateQueries({ queryKey: [`warehouse-${number}`] });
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

  const warehouse = data?.data?.warehouse;
  return (
    <section className="max-w-3xl space-y-5">
      <header>
        <h1 className="text-xl font-semibold">{editing ? "Edit warehouse" : "Add warehouse"}</h1>
      </header>
      <form key={number ?? "new-warehouse"} className="grid gap-4 sm:grid-cols-2" onSubmit={submit}>
        <div className="space-y-1.5">
          <Label htmlFor="name">
            Name <span className="text-destructive">*</span>
          </Label>
          <Input id="name" name="name" required maxLength={100} defaultValue={warehouse?.name ?? ""} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="location">Location</Label>
          <Input id="location" name="location" defaultValue={warehouse?.location ?? ""} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="total_square_metres">Total square metres</Label>
          <Input
            id="total_square_metres"
            name="total_square_metres"
            type="number"
            min="0"
            step="any"
            defaultValue={warehouse?.total_square_metres ?? 0}
          />
        </div>
        <div className="flex items-end gap-2 sm:col-span-2">
          <Button type="submit" disabled={createWarehouse.isPending || updateWarehouse.isPending}>
            {editing ? "Save changes" : "Create warehouse"}
          </Button>
          <Button type="button" variant="outline" onClick={() => navigate({ to: "/dashboard/inventory/warehouses" })}>
            Cancel
          </Button>
        </div>
      </form>
    </section>
  );
}

export function WarehouseEditRoutePage() {
  const { number } = useParams({ from: "/dashboard/inventory/warehouses/edit/$number" });
  return <WarehouseFormPage number={number} />;
}

export function WarehouseDetailsPage() {
  const { number } = useParams({ from: "/dashboard/inventory/warehouses/$number" });
  const { data, isLoading, isError } = useGetRequest<WarehouseDetailsResponse>(
    `inventory/warehouses/${number}`,
    `warehouse-${number}`,
    { number }
  );
  const warehouse = data?.data?.warehouse;

  if (isLoading) return <p className="text-muted-foreground text-sm">Loading warehouse...</p>;
  if (isError || !warehouse) return <p className="text-destructive text-sm">Could not load this warehouse.</p>;

  return (
    <section className="space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-muted-foreground text-sm">Warehouse</p>
          <h1 className="text-xl font-semibold">{warehouse.name}</h1>
        </div>
        <Button asChild variant="outline">
          <Link to="/dashboard/inventory/warehouses/edit/$number" params={{ number }}>
            Edit warehouse
          </Link>
        </Button>
      </header>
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
    </section>
  );
}
