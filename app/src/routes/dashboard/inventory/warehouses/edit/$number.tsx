import { createFileRoute } from "@tanstack/react-router";
import { WarehouseEditRoutePage } from "@/features/inventory/warehouses";

export const Route = createFileRoute("/dashboard/inventory/warehouses/edit/$number")({
  component: WarehouseEditRoutePage
});
