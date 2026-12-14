import { createFileRoute } from "@tanstack/react-router";
import { WarehouseFormPage } from "@/features/inventory/add-warehouse";

export const Route = createFileRoute("/dashboard/inventory/warehouses/create-new")({
  component: () => <WarehouseFormPage />
});
