import { createFileRoute } from "@tanstack/react-router";
import { QuotationsPage } from "@/features/quotations/quotations";

export const Route = createFileRoute("/dashboard/quotations")({ component: QuotationsPage });
