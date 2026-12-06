import { createFileRoute } from "@tanstack/react-router";
import { PayrollEditPage } from "@/features/payroll/payroll-form";

export const Route = createFileRoute("/dashboard/payroll/edit/$id")({
  component: PayrollEditPage
});
