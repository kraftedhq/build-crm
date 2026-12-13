import { Link, useParams } from "@tanstack/react-router";
import { format, isValid, parseISO } from "date-fns";
import { Pencil } from "lucide-react";
import { FeatureLayout } from "@/components/layouts/feature-layout";
import { Button } from "@/components/ui/button";
import useGetRequest from "@/hooks/use-get-request";
import { getCurrencySymbol } from "@/lib/utils";
import type { Payroll } from "@/types";

const formatDate = (date?: string | null) => {
  if (!date) return "—";
  const parsedDate = parseISO(date);
  return isValid(parsedDate) ? format(parsedDate, "dd MMM yyyy") : "—";
};

export function PayrollDetails({ id }: { id: string }) {
  const { data, isLoading, isError } = useGetRequest<Payroll>(`payrolls/${id}`, `payroll-${id}`, {
    id,
    queryKey: "payroll"
  });
  const payroll = data?.data;

  if (isLoading) return <p className="text-muted-foreground text-sm">Loading payroll...</p>;
  if (isError || !payroll) return <p className="text-destructive text-sm">Could not load this payroll record.</p>;

  const currency = getCurrencySymbol();
  const money = (amount: number) => `${currency} ${Number(amount).toFixed(2)}`;
  const details = [
    ["Personnel", payroll.personnel?.name ?? payroll.personnel_id],
    ["Period", `${formatDate(payroll.period_start)} – ${formatDate(payroll.period_end)}`],
    ["Status", payroll.status],
    ["Basic salary", money(payroll.basic_salary)],
    ["Allowances", money(payroll.allowances)],
    ["Deductions", money(payroll.deductions)],
    ["Net pay", money(payroll.net_pay)],
    ["Paid on", formatDate(payroll.paid_at)],
    ["Created", formatDate(payroll.created_at)],
    ["Updated", formatDate(payroll.updated_at)]
  ];

  return (
    <FeatureLayout
      icon="payroll"
      title="Payroll details"
      description={`Pay period ${formatDate(payroll.period_start)} – ${formatDate(payroll.period_end)}`}
      action={
        <Button asChild variant="outline">
          <Link to="/dashboard/payroll/edit/$id" params={{ id }}>
            <Pencil aria-hidden="true" />
            Edit payroll
          </Link>
        </Button>
      }>
      <dl className="grid gap-x-8 gap-y-5 border-t py-5 sm:grid-cols-2 lg:grid-cols-3">
        {details.map(([label, value]) => (
          <div key={label}>
            <dt className="text-muted-foreground text-sm">{label}</dt>
            <dd className="mt-1 text-sm font-medium wrap-break-word">{value}</dd>
          </div>
        ))}
      </dl>
      {payroll.notes && (
        <section className="space-y-2 border-t py-5">
          <h2 className="text-base font-semibold">Notes</h2>
          <p className="text-muted-foreground text-sm whitespace-pre-wrap">{payroll.notes}</p>
        </section>
      )}
    </FeatureLayout>
  );
}

export function PayrollDetailsRoute() {
  const { id } = useParams({ from: "/dashboard/payroll/$id" });
  return <PayrollDetails id={id} />;
}
