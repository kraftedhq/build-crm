import { createFileRoute } from "@tanstack/react-router";
import { PayrollFormPage } from "@/features/payroll/payroll";

export const Route = createFileRoute("/dashboard/payroll/create")({
  component: () => <PayrollFormPage />
});
