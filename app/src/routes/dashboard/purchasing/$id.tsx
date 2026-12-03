import { createFileRoute } from "@tanstack/react-router";
import { PurchaseOrderEditPage } from "@/features/purchasing/purchase-order-form";

export const Route = createFileRoute("/dashboard/purchasing/$id")({
  component: PurchaseOrderEditPage
});
