import { createFileRoute } from "@tanstack/react-router";
import { PurchaseOrderFormPage } from "@/features/purchasing/purchase-order-form";

export const Route = createFileRoute("/dashboard/purchasing/create")({
  component: PurchaseOrderFormPage
});
