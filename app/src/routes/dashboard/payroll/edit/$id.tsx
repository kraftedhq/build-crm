import { createFileRoute } from "@tanstack/react-router";
import { PayrollEditPage } from "@/features/payroll/payroll";

export const Route = createFileRoute("/dashboard/payroll/edit/$id")({
  component: PayrollEditPage
});
