import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { DataPagination } from "@/components/data-pagination";
import { EntityPageActions } from "@/components/entity-list-actions";
import { FeatureLayout } from "@/components/layouts/feature-layout";
import { StatusFilter } from "@/components/status-filter";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import useGetRequest from "@/hooks/use-get-request";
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

const payrollStatusFilterOptions = [
  { value: "ALL", label: "All Payroll" },
  ...PAYROLL_STATUS_OPTIONS.map((option) => ({ value: option.value, label: option.label }))
];

const PAGE_SIZE = 20;

export function PayrollPage() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("ALL");
  const queryClient = useQueryClient();
  const payrollQuery = useQuery({
    queryKey: ["payrolls", page, status],
    queryFn: async () => {
      const statusQuery = status === "ALL" ? "" : `&status=${encodeURIComponent(status)}`;
      const { data } = await getApi<{
        payroll?: Payroll[];
        meta?: { paging?: { total?: number } };
      }>(`payrolls?page=${page}&per_page=${PAGE_SIZE}${statusQuery}`);
      return {
        rows: data.payroll ?? [],
        total: data.meta?.paging?.total ?? data.payroll?.length ?? 0
      };
    }
  });

  const rows = payrollQuery.data?.rows ?? [];

  function exportRows() {
    const escape = (value: unknown) => `"${String(value ?? "").replaceAll('"', '""')}"`;
    const csv = [
      ["Personnel", "Period start", "Period end", "Status", "Net pay", "Deductions", "Paid"],
      ...rows.map((item) => [
        item.personnel?.name ?? "",
        item.period_start.slice(0, 10),
        item.period_end.slice(0, 10),
        item.status,
        item.net_pay,
        item.deductions,
        item.paid_at?.slice(0, 10) ?? ""
      ])
    ]
      .map((row) => row.map(escape).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "payroll.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <FeatureLayout
      icon="payroll"
      title={
        <StatusFilter
          value={status}
          options={payrollStatusFilterOptions}
          ariaLabel="Filter payroll by status"
          onValueChange={(value) => {
            setStatus(value);
            setPage(1);
          }}
        />
      }
      description="Administrative payroll periods and payments."
      action={
        <EntityPageActions
          createAction={
            <Button asChild>
              <Link to="/dashboard/payroll/create">
                <Plus aria-hidden="true" />
                New
              </Link>
            </Button>
          }
          onExportAll={exportRows}
          onRefresh={() => {
            void queryClient.invalidateQueries({ queryKey: ["payrolls"] });
            notifySuccess("Payroll list refreshed");
          }}
        />
      }>
      <DataTable
        data={rows}
        isLoading={payrollQuery.isLoading}
        isError={payrollQuery.isError}
        loadingMessage="Loading payroll records..."
        errorMessage="Could not load payroll records."
        emptyMessage="No payroll records found."
        columns={[
          {
            header: "Personnel",
            accessor: "personnel_id",
            cell: (item) => item.personnel?.name
          },
          {
            header: "Period",
            accessor: "period_start",
            cell: (item) => `${item.period_start.slice(0, 10)} – ${item.period_end.slice(0, 10)}`
          },
          { header: "Status", accessor: "status", cell: (item) => item.status },
          {
            header: "Net pay",
            accessor: "net_pay",
            cell: (item) => `${getCurrencySymbol()} ${Number(item.net_pay).toFixed(2)}`
          },
          {
            header: "Deductions",
            accessor: "deductions",
            cell: (item) => `${getCurrencySymbol()} ${Number(item.deductions).toFixed(2)}`
          },
          { header: "Paid", accessor: "paid_at", cell: (item) => item.paid_at?.slice(0, 10) ?? "—" }
        ]}
      />
      <DataPagination
        page={page}
        pageSize={PAGE_SIZE}
        totalCount={payrollQuery.data?.total ?? rows.length}
        itemLabel="payroll records"
        disabled={payrollQuery.isFetching}
        onPageChange={setPage}
      />
    </FeatureLayout>
  );
}

export function PayrollFormPage({ number }: { number?: string }) {
  const editing = Boolean(number);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const personnelQuery = useGetRequest<Personnel[]>("personnel?per_page=100", "payroll-personnel", {
    queryKey: "personnel"
  });
  const personnel = personnelQuery.data?.data ?? [];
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

  const form = useForm<PayrollFormInput, unknown, PayrollFormOutput>({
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
    <FeatureLayout icon="payroll" title={editing ? "Edit payroll" : "Create payroll"} className="max-w-3xl space-y-5">
      <Form {...form}>
        <form noValidate className="grid gap-4 sm:grid-cols-2" onSubmit={form.handleSubmit(submit)}>
          <FormField<PayrollFormInput, "personnel_id", PayrollFormOutput>
            control={form.control}
            name="personnel_id"
            render={({ field }) => (
              <FormItem className="space-y-1.5 sm:col-span-2">
                <FormLabel>Personnel *</FormLabel>
                <FormControl>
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
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField<PayrollFormInput, "period_start", PayrollFormOutput>
            control={form.control}
            name="period_start"
            render={({ field }) => (
              <FormItem className="space-y-1.5">
                <FormLabel>Period start</FormLabel>
                <FormControl>
                  <Input type="date" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField<PayrollFormInput, "period_end", PayrollFormOutput>
            control={form.control}
            name="period_end"
            render={({ field }) => (
              <FormItem className="space-y-1.5">
                <FormLabel>Period end</FormLabel>
                <FormControl>
                  <Input type="date" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField<PayrollFormInput, "status", PayrollFormOutput>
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

          {PAYROLL_AMOUNT_FIELDS.map((item) => (
            <FormField<PayrollFormInput, typeof item.name, PayrollFormOutput>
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

          <FormField<PayrollFormInput, "notes", PayrollFormOutput>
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

export { PayrollEditPage } from "./payroll-form";

type PayrollFormInput = z.input<typeof payrollSchema>;
type PayrollFormOutput = z.output<typeof payrollSchema>;
