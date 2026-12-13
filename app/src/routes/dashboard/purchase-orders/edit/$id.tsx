import { createFileRoute } from "@tanstack/react-router";
import { PurchaseOrderEditPage } from "@/features/purchase-orders/purchase-order-form";

export const Route = createFileRoute("/dashboard/purchase-orders/edit/$id")({
  component: PurchaseOrderEditPage
});
