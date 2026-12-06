import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate, useParams } from "@tanstack/react-router";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { FeatureLayout } from "@/components/layouts/feature-layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RemoteSearchSelect } from "@/components/ui/remote-search-select";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import usePatchRequest from "@/hooks/use-patch-request";
import usePostRequest from "@/hooks/use-post-request";
import { payrollSchema } from "@/lib/form-schemas";
import { notifyError, notifySuccess } from "@/lib/utils";
import { getApi } from "@/services/api-service";
import type { Payroll, PayrollPayload, Personnel } from "@/types";

export function PayrollForm({ id }: { id?: string }) {
  const editing = Boolean(id);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const createPayroll = usePostRequest({ url: "payrolls", queryKey: "payrolls" });
  const updatePayroll = usePatchRequest<PayrollPayload>({ url: `payrolls/${id}`, queryKey: "payrolls" });
  const payrollQuery = useQuery({
    queryKey: ["payroll", id],
    enabled: editing,
    queryFn: async () => {
      const { data } = await getApi<{ payroll: Payroll }>(`payrolls/${id}`);
      return data.payroll;
    }
  });
  const selectedPersonnelQuery = useQuery({
    queryKey: ["personnel", payrollQuery.data?.personnel_id],
    enabled: Boolean(payrollQuery.data?.personnel_id),
    queryFn: async () => {
      const { data } = await getApi<{ personnel: Personnel }>(`personnel/${payrollQuery.data?.personnel_id}`);
      return data.personnel;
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
      if (id) {
        await updatePayroll.mutateAsync(body);
        await queryClient.invalidateQueries({ queryKey: ["payroll", id] });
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
    <FeatureLayout icon="payroll" title={editing ? "Edit payroll" : "Create payroll"} className="max-w-3xl space-y-5">
      <form className="grid gap-4 sm:grid-cols-2" onSubmit={form.handleSubmit(submit)}>
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="personnel_id">Personnel</Label>
          <Controller
            name="personnel_id"
            control={form.control}
            render={({ field }) => (
              <RemoteSearchSelect
                id="personnel_id"
                endpoint="personnel"
                queryKey="personnel"
                responseKey="personnel"
                optionLabelKey="name"
                value={field.value}
                selectedOption={
                  selectedPersonnelQuery.data && {
                    id: selectedPersonnelQuery.data.id,
                    label: selectedPersonnelQuery.data.name
                  }
                }
                placeholder={selectedPersonnelQuery.isLoading ? "Loading personnel..." : "Select personnel"}
                onValueChange={field.onChange}
              />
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
                className="border-input min-h-24 w-full rounded-md border bg-transparent px-3 py-2 text-sm"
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
  return <PayrollForm id={id} />;
}

export function PayrollFormPage({ number }: { number?: string }) {
  return <PayrollForm id={number} />;
}
