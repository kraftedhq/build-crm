import { createFileRoute } from "@tanstack/react-router";
import { QuotationDetailsRoutePage } from "@/features/quotations/quotation-details";

export const Route = createFileRoute("/dashboard/quotations/$id")({
  component: QuotationDetailsRoutePage
});
