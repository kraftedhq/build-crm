import { createFileRoute } from "@tanstack/react-router";
import { QuotationCreatePage } from "@/features/quotations/quotations";

export const Route = createFileRoute("/dashboard/quotations/create")({ component: QuotationCreatePage });
