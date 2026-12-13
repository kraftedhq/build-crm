import { createFileRoute } from "@tanstack/react-router";
import { PurchaseOrderFormPage } from "@/features/purchase-orders/purchase-order-form";

export const Route = createFileRoute("/dashboard/purchase-orders/create")({
  component: PurchaseOrderFormPage
});
