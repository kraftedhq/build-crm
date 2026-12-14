import { createFileRoute } from "@tanstack/react-router";
import { InventoryItemFormPage } from "@/features/inventory/add-inventory-item";

export const Route = createFileRoute("/dashboard/inventory/warehouse/create-new")({
  component: () => <InventoryItemFormPage />
});
