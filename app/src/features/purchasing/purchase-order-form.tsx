import type { SubmitEvent } from "react";
import { useNavigate, useParams } from "@tanstack/react-router";
import { FeatureLayout } from "@/components/layouts/feature-layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import useGetRequest from "@/hooks/use-get-request";
import usePatchRequest from "@/hooks/use-patch-request";
import usePostRequest from "@/hooks/use-post-request";
import { notifyError, notifySuccess } from "@/lib/utils";
import type { PurchaseOrder, PurchaseOrderPayload } from "@/types";

export function PurchaseOrderFormPage({ id }: { id?: string }) {
  const editing = Boolean(id);
  const navigate = useNavigate();
  const { data, isLoading, isError } = useGetRequest<PurchaseOrder>(
    id ? `purchasing/${id}` : "",
    `purchase-order-${id}`,
    { id, enabled: editing }
  );
  const create = usePostRequest({ url: "purchasing", queryKey: "purchase_orders" });
  const update = usePatchRequest<PurchaseOrderPayload>({ url: `purchasing/${id}`, queryKey: "purchase_orders" });

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const value = (name: string) => String(form.get(name) ?? "").trim();
    const number = (name: string) => Number(form.get(name) || 0);
    const payload: PurchaseOrderPayload = {
      tenant_id: value("tenant_id"),
      project_id: value("project_id") || undefined,
      requisition_id: value("requisition_id") || undefined,
      supplier_id: value("supplier_id") || undefined,
      id: value("id"),
      status: value("status") as PurchaseOrderPayload["status"],
      currency_code: value("currency_code") || "USD",
      order_date: value("order_date") || undefined,
      expected_date: value("expected_date") || undefined,
      subtotal: number("subtotal"),
      tax_total: number("tax_total"),
      grand_total: number("grand_total"),
      payment_terms: value("payment_terms"),
      delivery_address: value("delivery_address"),
      notes: value("notes"),
      created_by: value("created_by")
    };
    try {
      if (id) await update.mutateAsync(payload);
      else await create.mutateAsync(payload);
      notifySuccess(`Purchase order ${editing ? "updated" : "created"}`);
      await navigate({ to: "/dashboard/purchasing" });
    } catch (error) {
      notifyError(error instanceof Error ? error.message : "Purchase order could not be saved");
    }
  }

  if (editing && isLoading) return <p className="text-muted-foreground text-sm">Loading purchase order...</p>;
  if (editing && (isError || !data?.data))
    return <p className="text-destructive text-sm">Could not load this purchase order.</p>;
  const item = data?.data;

  return (
    <FeatureLayout
      icon="purchasing"
      title={editing ? "Edit purchase order" : "Create purchase order"}
      description="Purchase orders and supplier commitments"
      className="max-w-3xl space-y-5">
      <form key={id ?? "new-purchase-order"} className="grid gap-4 sm:grid-cols-2" onSubmit={submit}>
        <div className="space-y-1.5">
          <Label htmlFor="number">Purchase order number *</Label>
          <Input id="number" name="number" required defaultValue={item?.id ?? ""} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="tenant_id">Tenant ID *</Label>
          <Input id="tenant_id" name="tenant_id" required defaultValue={item?.tenant_id ?? ""} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="supplier_id">Supplier ID</Label>
          <Input id="supplier_id" name="supplier_id" defaultValue={item?.supplier_id ?? ""} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="requisition_id">Requisition ID</Label>
          <Input id="requisition_id" name="requisition_id" defaultValue={item?.requisition_id ?? ""} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="currency_code">Currency</Label>
          <Input id="currency_code" name="currency_code" defaultValue={item?.currency_code ?? "USD"} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="created_by">Created by *</Label>
          <Input id="created_by" name="created_by" required defaultValue={item?.created_by ?? ""} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="order_date">Order date</Label>
          <Input id="order_date" name="order_date" type="date" defaultValue={item?.order_date ?? ""} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="expected_date">Expected date</Label>
          <Input id="expected_date" name="expected_date" type="date" defaultValue={item?.expected_date ?? ""} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="subtotal">Subtotal</Label>
          <Input id="subtotal" name="subtotal" type="number" min="0" step="0.01" defaultValue={item?.subtotal ?? 0} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="tax_total">Tax total</Label>
          <Input
            id="tax_total"
            name="tax_total"
            type="number"
            min="0"
            step="0.01"
            defaultValue={item?.tax_total ?? 0}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="grand_total">Grand total</Label>
          <Input
            id="grand_total"
            name="grand_total"
            type="number"
            min="0"
            step="0.01"
            defaultValue={item?.grand_total ?? 0}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="status">Status</Label>
          <Select name="status" defaultValue={item?.status ?? "DRAFT"}>
            <SelectTrigger id="status">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {["DRAFT", "SENT", "ACKNOWLEDGED", "PARTIALLY_RECEIVED", "RECEIVED", "CANCELLED", "CLOSED"].map(
                (status) => (
                  <SelectItem key={status} value={status}>
                    {status}
                  </SelectItem>
                )
              )}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="payment_terms">Payment terms</Label>
          <Textarea id="payment_terms" name="payment_terms" defaultValue={item?.payment_terms ?? ""} />
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="delivery_address">Delivery address</Label>
          <Textarea id="delivery_address" name="delivery_address" defaultValue={item?.delivery_address ?? ""} />
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="notes">Notes</Label>
          <Textarea id="notes" name="notes" defaultValue={item?.notes ?? ""} />
        </div>
        <div className="flex gap-2 sm:col-span-2">
          <Button type="submit" disabled={create.isPending || update.isPending}>
            {editing ? "Save changes" : "Create purchase order"}
          </Button>
          <Button type="button" variant="outline" onClick={() => void navigate({ to: "/dashboard/purchasing" })}>
            Cancel
          </Button>
        </div>
      </form>
    </FeatureLayout>
  );
}

export function PurchaseOrderEditPage() {
  const { id } = useParams({ from: "/dashboard/purchasing/$id" });
  return <PurchaseOrderFormPage id={id} />;
}
