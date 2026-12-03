import { createFileRoute } from "@tanstack/react-router";
import { MaterialPriceDetailsRoutePage } from "@/features/material-prices/material-price-details";

export const Route = createFileRoute("/dashboard/material-prices/$id")({
  component: MaterialPriceDetailsRoutePage
});
