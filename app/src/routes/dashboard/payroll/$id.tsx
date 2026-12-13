import { createFileRoute } from "@tanstack/react-router";
import { PayrollDetailsRoute } from "@/features/payroll/payroll-details";

export const Route = createFileRoute("/dashboard/payroll/$id")({ component: PayrollDetailsRoute });
