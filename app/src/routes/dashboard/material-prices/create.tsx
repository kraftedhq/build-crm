import { createFileRoute } from "@tanstack/react-router";
import { MaterialPriceFormPage } from "@/features/material-prices/material-price-form-page";

export const Route = createFileRoute("/dashboard/material-prices/create")({
  component: () => <MaterialPriceFormPage />
});
