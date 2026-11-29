import { createFileRoute } from "@tanstack/react-router";
import { MaterialPriceEditPage } from "@/features/material-prices/material-price-form-page";

export const Route = createFileRoute("/dashboard/material-prices/edit/$number")({ component: MaterialPriceEditPage });
