import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate, useParams } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { FeatureLayout } from "@/components/layouts/feature-layout";
import { Button } from "@/components/ui/button";
import { DatePickerSimple } from "@/components/ui/date-picker";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { RemoteSearchSelect } from "@/components/ui/remote-search-select";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import usePatchRequest from "@/hooks/use-patch-request";
import usePostRequest from "@/hooks/use-post-request";
import { payrollSchema } from "@/lib/form-schemas";
import { getCurrencySymbol, notifyError, notifySuccess } from "@/lib/utils";
import { getApi } from "@/services/api-service";
import {
  PAYROLL_AMOUNT_FIELDS,
  PAYROLL_STATUS_OPTIONS,
  type Payroll,
  type PayrollPayload,
  type Personnel
} from "@/types";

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
      const body = {
        ...payload,
        currency_code: "UGX",
        tenant_id: "",
        created_by: "",
        paid_at: payload.paid_at || undefined
      };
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
      <Form {...form}>
        <form noValidate className="grid gap-4 sm:grid-cols-2" onSubmit={form.handleSubmit(submit)}>
          <FormField
            control={form.control}
            name="personnel_id"
            render={({ field }) => (
              <FormItem className="space-y-1.5 sm:col-span-2">
                <FormLabel>Personnel *</FormLabel>
                <FormControl>
                  <RemoteSearchSelect
                    id="personnel_id"
                    endpoint="personnel"
                    queryKey="personnel"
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
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="period_start"
            render={({ field }) => (
              <FormItem className="space-y-1.5">
                <FormControl>
                  <DatePickerSimple
                    label="Period start"
                    value={field.value}
                    onChange={field.onChange}
                    className="w-full"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="period_end"
            render={({ field }) => (
              <FormItem className="space-y-1.5">
                <FormControl>
                  <DatePickerSimple
                    label="Period end"
                    value={field.value}
                    onChange={field.onChange}
                    className="w-full"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {editing ? (
            <FormField
              control={form.control}
              name="status"
              render={({ field }) => (
                <FormItem className="space-y-1.5">
                  <FormLabel>Status</FormLabel>
                  <FormControl>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger id="status">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {PAYROLL_STATUS_OPTIONS.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          ) : null}

          {PAYROLL_AMOUNT_FIELDS.map((item) => (
            <FormField
              key={item.name}
              control={form.control}
              name={item.name}
              render={({ field }) => (
                <FormItem className="space-y-1.5">
                  <FormLabel>
                    {item.label} ({getCurrencySymbol()})
                  </FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      min="0"
                      step="0.01"
                      value={field.value}
                      onChange={(event) => field.onChange(Number(event.target.value))}
                      onBlur={field.onBlur}
                      name={field.name}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          ))}

          <FormField
            control={form.control}
            name="paid_at"
            render={({ field }) => (
              <FormItem className="space-y-1.5 sm:col-span-2">
                <FormControl>
                  <DatePickerSimple label="Paid at" value={field.value} onChange={field.onChange} className="w-full" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="notes"
            render={({ field }) => (
              <FormItem className="space-y-1.5 sm:col-span-2">
                <FormLabel>Notes</FormLabel>
                <FormControl>
                  <textarea
                    {...field}
                    className="border-input min-h-24 w-full rounded-md border bg-transparent px-3 py-2 text-sm"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="flex gap-2 sm:col-span-2">
            <Button type="submit" disabled={form.formState.isSubmitting}>
              {editing ? "Save changes" : "Create payroll"}
            </Button>
            <Button type="button" variant="outline" onClick={() => void navigate({ to: "/dashboard/payroll" })}>
              Cancel
            </Button>
          </div>
        </form>
      </Form>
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
