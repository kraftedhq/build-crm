import { createFileRoute } from "@tanstack/react-router";
import { CustomerDetailsRoutePage } from "@/features/customers/customer-details";

export const Route = createFileRoute("/dashboard/customers/$id")({ component: CustomerDetailsRoutePage });
