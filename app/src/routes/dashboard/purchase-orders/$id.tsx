import { createFileRoute } from "@tanstack/react-router";
import { PurchaseOrderDetailsRoutePage } from "@/features/purchase-orders/purchase-order-details";

export const Route = createFileRoute("/dashboard/purchase-orders/$id")({
  component: PurchaseOrderDetailsRoutePage
});
