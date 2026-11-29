import { createFileRoute } from "@tanstack/react-router";
import { CustomerEditPage } from "@/features/customers/customer-form";

export const Route = createFileRoute("/dashboard/customers/edit/$number")({ component: CustomerEditPage });
