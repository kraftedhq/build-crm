import { createFileRoute } from "@tanstack/react-router";
import { StockMovementFormPage } from "@/features/inventory/add-stock-movement";

export const Route = createFileRoute("/dashboard/inventory/stock-movement/create-new")({
  component: StockMovementFormPage
});
