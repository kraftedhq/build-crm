import { createFileRoute } from "@tanstack/react-router";
import { WarehousesPage } from "@/features/inventory/warehouses";

export const Route = createFileRoute("/dashboard/inventory/warehouses")({ component: WarehousesPage });
