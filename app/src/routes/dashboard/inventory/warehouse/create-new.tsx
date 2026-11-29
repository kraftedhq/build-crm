import { createFileRoute } from "@tanstack/react-router";
import { InventoryItemFormPage } from "@/features/inventory/warehouse-inventory";

export const Route = createFileRoute("/dashboard/inventory/warehouse/create-new")({
  component: () => <InventoryItemFormPage />
});
