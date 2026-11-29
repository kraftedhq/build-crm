import { createFileRoute } from "@tanstack/react-router";
import { MaterialPricesPage } from "@/features/material-prices/material-prices-page";

export const Route = createFileRoute("/dashboard/material-prices")({ component: MaterialPricesPage });
