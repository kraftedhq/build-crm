import { createFileRoute } from "@tanstack/react-router";
import { MaterialPriceEditPage } from "@/features/material-prices/material-price-form";

export const Route = createFileRoute("/dashboard/material-prices/edit/$id")({
  component: MaterialPriceEditPage
});
