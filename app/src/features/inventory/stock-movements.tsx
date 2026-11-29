import type { SubmitEvent } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import useGetRequest from "@/hooks/use-get-request";
import usePostRequest from "@/hooks/use-post-request";
import { notifyError, notifySuccess } from "@/lib/utils";
import type { MaterialOption, StockMovement, StockMovementPayload, Warehouse } from "@/types";

export function StockMovementsPage() {
  const { data, isLoading, isError } = useGetRequest<StockMovement[]>("inventory/movements", "stock-movements");
  const movements = data?.data ?? [];

  return (
    <section className="space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold">Stock In / Out</h1>
          <p className="text-muted-foreground mt-1 text-sm">Recent stock movements across warehouses.</p>
        </div>
        <Button asChild>
          <Link to="/dashboard/inventory/stock-movement/create-new">
            <Plus aria-hidden="true" />
            Record movement
          </Link>
        </Button>
      </header>
      <div className="bg-background overflow-hidden rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>Material</TableHead>
              <TableHead>Warehouse</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Quantity</TableHead>
              <TableHead>Reference</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading && (
              <TableRow>
                <TableCell colSpan={6} className="text-muted-foreground h-24 text-center">
                  Loading stock movements...
                </TableCell>
              </TableRow>
            )}
            {isError && (
              <TableRow>
                <TableCell colSpan={6} className="text-destructive h-24 text-center">
                  Could not load stock movements.
                </TableCell>
              </TableRow>
            )}
            {!isLoading && !isError && movements.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="text-muted-foreground h-24 text-center">
                  No stock movements have been recorded.
                </TableCell>
              </TableRow>
            )}
            {!isError &&
              movements.map((movement) => (
                <TableRow key={movement.number}>
                  <TableCell>
                    {movement.movement_date ? new Date(movement.movement_date).toLocaleDateString() : "—"}
                  </TableCell>
                  <TableCell className="font-medium">{movement.material_name}</TableCell>
                  <TableCell>{movement.warehouse_name}</TableCell>
                  <TableCell>
                    <span className={movement.movement_type === "IN" ? "text-emerald-700" : "text-amber-700"}>
                      {movement.movement_type === "IN" ? "Stock in" : "Stock out"}
                    </span>
                  </TableCell>
                  <TableCell>{Number(movement.quantity).toLocaleString()}</TableCell>
                  <TableCell>{movement.reference || "—"}</TableCell>
                </TableRow>
              ))}
          </TableBody>
        </Table>
      </div>
      <p className="text-muted-foreground text-sm">Showing {movements.length} recent movements (maximum 200).</p>
    </section>
  );
}

export function StockMovementFormPage() {
  const navigate = useNavigate();
  const {
    data: materialData,
    isLoading: materialsLoading,
    isError: materialsError
  } = useGetRequest<MaterialOption[]>("material-prices?page=1&limit=100", "inventory-material-options");
  const {
    data: warehouseData,
    isLoading: warehousesLoading,
    isError: warehousesError
  } = useGetRequest<Warehouse[]>("inventory/warehouses", "warehouses");
  const recordMovement = usePostRequest({ url: "inventory/movements", queryKey: "stock-movements" });

  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const payload: StockMovementPayload = {
      material_number: String(formData.get("material_number") ?? ""),
      warehouse_number: String(formData.get("warehouse_number") ?? ""),
      movement_type: formData.get("movement_type") === "OUT" ? "OUT" : "IN",
      quantity: Number(formData.get("quantity")),
      reference: String(formData.get("reference") ?? "").trim(),
      notes: String(formData.get("notes") ?? "").trim()
    };
    void saveMovement(payload);
  }

  async function saveMovement(payload: StockMovementPayload) {
    try {
      await recordMovement.mutateAsync(payload);
      notifySuccess("Stock movement recorded");
      await navigate({ to: "/dashboard/inventory/stock-movement" });
    } catch (error) {
      notifyError(error instanceof Error ? error.message : "Stock movement could not be recorded");
    }
  }

  const formDisabled =
    materialsLoading || warehousesLoading || materialsError || warehousesError || recordMovement.isPending;
  return (
    <section className="max-w-3xl space-y-5">
      <header>
        <h1 className="text-xl font-semibold">Record stock movement</h1>
        <p className="text-muted-foreground mt-1 text-sm">Stock out movements cannot exceed the available quantity.</p>
      </header>
      {(materialsError || warehousesError) && (
        <p className="text-destructive text-sm">Materials or warehouses could not be loaded.</p>
      )}
      <form className="grid gap-4 sm:grid-cols-2" onSubmit={submit}>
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
          <Label htmlFor="movement_type">
            Movement type <span className="text-destructive">*</span>
          </Label>
          <Select name="movement_type" required defaultValue="IN">
            <SelectTrigger id="movement_type" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="IN">Stock in</SelectItem>
              <SelectItem value="OUT">Stock out</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="quantity">
            Quantity <span className="text-destructive">*</span>
          </Label>
          <Input id="quantity" name="quantity" type="number" required min="0.01" step="0.01" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="reference">Reference</Label>
          <Input id="reference" name="reference" maxLength={100} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="notes">Notes</Label>
          <textarea
            id="notes"
            name="notes"
            maxLength={500}
            className="border-input bg-background min-h-24 w-full rounded-md border px-3 py-2 text-sm"
          />
        </div>
        <div className="flex items-end gap-2 sm:col-span-2">
          <Button type="submit" disabled={Boolean(formDisabled)}>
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
    </section>
  );
}
