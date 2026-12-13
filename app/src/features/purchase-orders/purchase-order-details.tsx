import { Link, useParams } from "@tanstack/react-router";
import { Pencil } from "lucide-react";
import { FeatureLayout } from "@/components/layouts/feature-layout";
import { Button } from "@/components/ui/button";
import useGetRequest from "@/hooks/use-get-request";
import { formatCurrency } from "@/lib/utils";
import type { PurchaseOrder } from "@/types";

const formatDate = (date?: string) => (date ? new Date(date).toLocaleDateString() : "—");

export function PurchaseOrderDetailsPage({ id }: { id: string }) {
  const { data, isLoading, isError } = useGetRequest<PurchaseOrder>(`purchasing/${id}`, `purchase-order-${id}`, {
    id,
    queryKey: "purchase_order"
  });
  const purchaseOrder = data?.data;

  if (isLoading) return <p className="text-muted-foreground text-sm">Loading purchase order...</p>;
  if (isError || !purchaseOrder) return <p className="text-destructive text-sm">Could not load this purchase order.</p>;

  const details = [
    ["Purchase order number", purchaseOrder.number || "—"],
    ["Status", purchaseOrder.status],
    ["Supplier", purchaseOrder.supplier?.name || "—"],
    ["Requisition", purchaseOrder.requisition?.number || purchaseOrder.requisition?.title || "—"],
    ["Project", purchaseOrder.project?.name || "—"],
    ["Order date", formatDate(purchaseOrder.order_date)],
    ["Expected date", formatDate(purchaseOrder.expected_date)],
    ["Subtotal", formatCurrency(purchaseOrder.subtotal || 0)],
    ["Tax total", formatCurrency(purchaseOrder.tax_total || 0)],
    ["Grand total", formatCurrency(purchaseOrder.grand_total || 0)],
    ["Created", formatDate(purchaseOrder.created_at)]
  ];

  return (
    <FeatureLayout
      icon="purchasing"
      title={purchaseOrder.number || "Purchase order"}
      description="Purchase order details"
      action={
        <Button asChild variant="outline">
          <Link to="/dashboard/purchase-orders/edit/$id" params={{ id }}>
            <Pencil aria-hidden="true" />
            Edit purchase order
          </Link>
        </Button>
      }>
      <dl className="grid gap-x-8 gap-y-5 border-t py-5 sm:grid-cols-2 lg:grid-cols-3">
        {details.map(([label, value]) => (
          <div key={label}>
            <dt className="text-muted-foreground text-sm">{label}</dt>
            <dd className="mt-1 text-sm font-medium wrap-break-word">{value}</dd>
          </div>
        ))}
      </dl>
      {purchaseOrder.payment_terms && (
        <section className="space-y-2 border-t py-5">
          <h2 className="text-base font-semibold">Payment terms</h2>
          <p className="text-muted-foreground text-sm whitespace-pre-wrap">{purchaseOrder.payment_terms}</p>
        </section>
      )}
      {purchaseOrder.delivery_address && (
        <section className="space-y-2 border-t py-5">
          <h2 className="text-base font-semibold">Delivery address</h2>
          <p className="text-muted-foreground text-sm whitespace-pre-wrap">{purchaseOrder.delivery_address}</p>
        </section>
      )}
      {purchaseOrder.notes && (
        <section className="space-y-2 border-t py-5">
          <h2 className="text-base font-semibold">Notes</h2>
          <p className="text-muted-foreground text-sm whitespace-pre-wrap">{purchaseOrder.notes}</p>
        </section>
      )}
    </FeatureLayout>
  );
}

export function PurchaseOrderDetailsRoutePage() {
  const { id } = useParams({ from: "/dashboard/purchase-orders/$id" });
  return <PurchaseOrderDetailsPage id={id} />;
}
