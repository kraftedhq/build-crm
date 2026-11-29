import { createFileRoute } from "@tanstack/react-router";
import { WarehouseDetailsPage } from "@/features/inventory/warehouses";

export const Route = createFileRoute("/dashboard/inventory/warehouses/$number")({ component: WarehouseDetailsPage });
