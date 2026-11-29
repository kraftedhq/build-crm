import { createFileRoute } from "@tanstack/react-router";
import { InventoryItemEditPage } from "@/features/inventory/warehouse-inventory";

export const Route = createFileRoute("/dashboard/inventory/warehouse/edit/$number")({
  component: InventoryItemEditPage
});
