import { createFileRoute } from "@tanstack/react-router";
import { QuotationCreatePage } from "@/features/quotations/quotation-form";

export const Route = createFileRoute("/dashboard/quotations/create")({ component: QuotationCreatePage });
