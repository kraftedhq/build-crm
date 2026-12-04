import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate, useParams } from "@tanstack/react-router";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { useConfirmDialog } from "@/components/confirm-dialog";
import { FeatureLayout } from "@/components/layouts/feature-layout";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import useGetRequest from "@/hooks/use-get-request";
import usePatchRequest from "@/hooks/use-patch-request";
import usePostRequest from "@/hooks/use-post-request";
import { payrollSchema } from "@/lib/form-schemas";
import { notifyError, notifySuccess } from "@/lib/utils";
import { deleteApi, getApi } from "@/services/api-service";
import type { Payroll, PayrollPayload, Personnel } from "@/types";

export function PayrollPage() {
  const confirmDialog = useConfirmDialog();
  const queryClient = useQueryClient();
  const payrollQuery = useQuery({
    queryKey: ["payrolls"],
    queryFn: async () => {
      const { data } = await getApi<{ payroll?: Payroll[]; data?: Payroll[] }>("payrolls?page=1&per_page=100");
      return data.payroll ?? data.data ?? [];
    }
  });
  const remove = useMutation({
    mutationFn: (id: string) => deleteApi(`payrolls/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["payrolls"] })
  });

  async function removePayroll(item: Payroll) {
    if (!(await confirmDialog({ title: "Delete payroll record", description: "Delete this payroll record?" }))) return;
    try {
      await remove.mutateAsync(item.id);
      notifySuccess("Payroll record deleted");
    } catch {
      notifyError("Payroll record could not be deleted");
    }
  }

  const rows = payrollQuery.data ?? [];

  return (
    <FeatureLayout
      title="Payroll"
      description="Administrative payroll periods and payments."
      action={
        <Button asChild>
          <Link to="/dashboard/payroll/create">
            <Plus aria-hidden="true" />
            Create payroll
          </Link>
        </Button>
      }>
      <DataTable
        data={rows}
        isLoading={payrollQuery.isLoading}
        isError={payrollQuery.isError}
        loadingMessage="Loading payroll records..."
        errorMessage="Could not load payroll records."
        emptyMessage="No payroll records found."
        columns={[
          { header: "Personnel", accessor: "personnel_id", cell: (item) => item.personnel_id },
          {
            header: "Period",
            accessor: "period_start",
            cell: (item) => `${item.period_start.slice(0, 10)} – ${item.period_end.slice(0, 10)}`
          },
          { header: "Status", accessor: "status", cell: (item) => item.status },
          {
            header: "Net pay",
            accessor: "net_pay",
            cell: (item) => `${item.currency_code} ${Number(item.net_pay).toFixed(2)}`
          },
          { header: "Paid", accessor: "paid_at", cell: (item) => item.paid_at?.slice(0, 10) ?? "—" },
          {
            header: <span className="block text-right">Actions</span>,
            className: "text-right",
            cell: (item) => (
              <div className="flex justify-end gap-1">
                <Button asChild size="icon-sm" variant="ghost" aria-label="Edit payroll">
                  <Link to="/dashboard/payroll/edit/$id" params={{ id: item.id }}>
                    <Pencil aria-hidden="true" />
                  </Link>
                </Button>
                <Button
                  size="icon-sm"
                  variant="ghost"
                  aria-label="Delete payroll"
                  disabled={remove.isPending}
                  onClick={() => void removePayroll(item)}>
                  <Trash2 aria-hidden="true" />
                </Button>
              </div>
            )
          }
        ]}
      />
    </FeatureLayout>
  );
}

export function PayrollFormPage({ number }: { number?: string }) {
  const editing = Boolean(number);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data: personnelData } = useGetRequest<Personnel[]>("personnel", "personnel");
  const personnel = personnelData?.data ?? [];
  const createPayroll = usePostRequest({ url: "payrolls", queryKey: "payrolls" });
  const updatePayroll = usePatchRequest<PayrollPayload>({ url: `payrolls/${number}`, queryKey: "payrolls" });
  const payrollQuery = useQuery({
    queryKey: ["payroll", number],
    enabled: editing,
    queryFn: async () => {
      const { data } = await getApi<{ payroll: Payroll }>(`payrolls/${number}`);
      return data.payroll;
    }
  });

  const form = useForm<z.input<typeof payrollSchema>, unknown, z.output<typeof payrollSchema>>({
    resolver: zodResolver(payrollSchema),
    defaultValues: {
      personnel_id: "",
      period_start: "",
      period_end: "",
      status: "DRAFT",
      currency_code: "USD",
      basic_salary: 0,
      allowances: 0,
      deductions: 0,
      paid_at: "",
      notes: ""
    }
  });

  useEffect(() => {
    if (payrollQuery.data) {
      const item = payrollQuery.data;
      form.reset({
        personnel_id: item.personnel_id,
        period_start: item.period_start.slice(0, 10),
        period_end: item.period_end.slice(0, 10),
        status: item.status,
        currency_code: item.currency_code,
        basic_salary: item.basic_salary,
        allowances: item.allowances,
        deductions: item.deductions,
        paid_at: item.paid_at?.slice(0, 10) ?? "",
        notes: item.notes ?? ""
      });
    }
  }, [payrollQuery.data, form]);

  async function submit(payload: z.output<typeof payrollSchema>) {
    try {
      const body = { ...payload, tenant_id: "", created_by: "", paid_at: payload.paid_at || undefined };
      if (number) {
        await updatePayroll.mutateAsync(body);
        await queryClient.invalidateQueries({ queryKey: ["payroll", number] });
        notifySuccess("Payroll record updated");
      } else {
        await createPayroll.mutateAsync(body);
        notifySuccess("Payroll record created");
      }
      await navigate({ to: "/dashboard/payroll" });
    } catch (error) {
      notifyError(error instanceof Error ? error.message : "Payroll record could not be saved");
    }
  }

  if (editing && payrollQuery.isLoading) return <p className="text-muted-foreground text-sm">Loading payroll...</p>;
  if (editing && (payrollQuery.isError || !payrollQuery.data))
    return <p className="text-destructive text-sm">Could not load this payroll record.</p>;

  return (
    <FeatureLayout title={editing ? "Edit payroll" : "Create payroll"} className="max-w-3xl space-y-5">
      <form className="grid gap-4 sm:grid-cols-2" onSubmit={form.handleSubmit(submit)}>
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="personnel_id">Personnel</Label>
          <Controller
            name="personnel_id"
            control={form.control}
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger id="personnel_id">
                  <SelectValue placeholder="Select personnel" />
                </SelectTrigger>
                <SelectContent>
                  {personnel.map((person) => (
                    <SelectItem key={person.id} value={person.id}>
                      {person.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
          {form.formState.errors.personnel_id && (
            <p className="text-destructive text-xs">{form.formState.errors.personnel_id.message}</p>
          )}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="period_start">Period start</Label>
          <Controller
            name="period_start"
            control={form.control}
            render={({ field }) => <Input id="period_start" type="date" {...field} />}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="period_end">Period end</Label>
          <Controller
            name="period_end"
            control={form.control}
            render={({ field }) => <Input id="period_end" type="date" {...field} />}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="status">Status</Label>
          <Controller
            name="status"
            control={form.control}
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger id="status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="DRAFT">Draft</SelectItem>
                  <SelectItem value="APPROVED">Approved</SelectItem>
                  <SelectItem value="PAID">Paid</SelectItem>
                  <SelectItem value="CANCELLED">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            )}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="currency_code">Currency</Label>
          <Controller
            name="currency_code"
            control={form.control}
            render={({ field }) => <Input id="currency_code" maxLength={3} {...field} />}
          />
        </div>
        {[
          { name: "basic_salary" as const, label: "Basic salary" },
          { name: "allowances" as const, label: "Allowances" },
          { name: "deductions" as const, label: "Deductions" }
        ].map((field) => (
          <div className="space-y-1.5" key={field.name}>
            <Label htmlFor={field.name}>{field.label}</Label>
            <Controller
              name={field.name}
              control={form.control}
              render={({ field: input }) => (
                <Input
                  id={field.name}
                  type="number"
                  min="0"
                  step="0.01"
                  value={input.value}
                  onChange={(event) => input.onChange(Number(event.target.value))}
                  onBlur={input.onBlur}
                  name={input.name}
                />
              )}
            />
          </div>
        ))}
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="notes">Notes</Label>
          <Controller
            name="notes"
            control={form.control}
            render={({ field }) => (
              <textarea
                id="notes"
                {...field}
                className="border-input bg-background min-h-24 w-full rounded-md border px-3 py-2 text-sm"
              />
            )}
          />
        </div>
        <div className="flex gap-2 sm:col-span-2">
          <Button type="submit" disabled={form.formState.isSubmitting}>
            {editing ? "Save changes" : "Create payroll"}
          </Button>
          <Button type="button" variant="outline" onClick={() => void navigate({ to: "/dashboard/payroll" })}>
            Cancel
          </Button>
        </div>
      </form>
    </FeatureLayout>
  );
}

export function PayrollEditPage() {
  const { id } = useParams({ from: "/dashboard/payroll/edit/$id" });
  return <PayrollFormPage number={id} />;
}
