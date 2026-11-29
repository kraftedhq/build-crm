import { createFileRoute } from "@tanstack/react-router";
import { CustomerFormPage } from "@/features/customers/customer-form";

export const Route = createFileRoute("/dashboard/customers/create")({
  component: () => <CustomerFormPage />
});
