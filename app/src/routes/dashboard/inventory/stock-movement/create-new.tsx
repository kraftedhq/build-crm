import { createFileRoute } from "@tanstack/react-router";
import { StockMovementFormPage } from "@/features/inventory/stock-movements";

export const Route = createFileRoute("/dashboard/inventory/stock-movement/create-new")({
  component: StockMovementFormPage
});
