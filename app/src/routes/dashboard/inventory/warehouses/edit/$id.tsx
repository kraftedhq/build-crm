import { createFileRoute } from "@tanstack/react-router";
import { WarehouseEditRoutePage } from "@/features/inventory/add-warehouse";

export const Route = createFileRoute("/dashboard/inventory/warehouses/edit/$id")({
  component: WarehouseEditRoutePage
});
