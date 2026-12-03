import { createFileRoute } from "@tanstack/react-router";
import { QuotationDetailsRoutePage } from "@/features/quotations/quotations";

export const Route = createFileRoute("/dashboard/quotations/$id")({
  component: QuotationDetailsRoutePage
});
