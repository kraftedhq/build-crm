import { createFileRoute } from "@tanstack/react-router";
import { PayrollForm } from "@/features/payroll/payroll-form";

export const Route = createFileRoute("/dashboard/payroll/create")({
  component: () => <PayrollForm />
});
