import { createFileRoute } from "@tanstack/react-router";
import { InventoryItemEditPage } from "@/features/inventory/add-inventory-item";

export const Route = createFileRoute("/dashboard/inventory/warehouse/edit/$id")({
  component: InventoryItemEditPage
});
