import { createFileRoute } from "@tanstack/react-router";
import { WarehouseInventoryPage } from "@/features/inventory/warehouse-inventory";

export const Route = createFileRoute("/dashboard/inventory/warehouse")({ component: WarehouseInventoryPage });
