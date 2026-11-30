import { createFileRoute } from "@tanstack/react-router";
import { CustomerForm } from "@/features/customers/customer-form";

export const Route = createFileRoute("/dashboard/customers/create")({
  component: CustomerForm
});
