import { createFileRoute } from "@tanstack/react-router";
import { MaterialPriceDetailsRoutePage } from "@/features/material-prices/material-price-details-page";

export const Route = createFileRoute("/dashboard/material-prices/$number")({
  component: MaterialPriceDetailsRoutePage
});
