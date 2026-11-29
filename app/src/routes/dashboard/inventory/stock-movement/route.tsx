import { createFileRoute } from "@tanstack/react-router";
import { StockMovementsPage } from "@/features/inventory/stock-movements";

export const Route = createFileRoute("/dashboard/inventory/stock-movement")({ component: StockMovementsPage });
