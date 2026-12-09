import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate, useParams } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { FeatureLayout } from "@/components/layouts/feature-layout";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import useGetRequest from "@/hooks/use-get-request";
import usePatchRequest from "@/hooks/use-patch-request";
import usePostRequest from "@/hooks/use-post-request";
import { contractSchema } from "@/lib/form-schemas";
import { notifyError, notifySuccess } from "@/lib/utils";
import type { Contract, ContractPayload } from "@/types";

type ContractFormInput = z.input<typeof contractSchema>;
type ContractFormOutput = z.output<typeof contractSchema>;

export function ContractFormPage({ id }: { id?: string }) {
  const editing = Boolean(id);
  const navigate = useNavigate();
  const { data, isLoading, isError } = useGetRequest<Contract>(id ? `contracts/${id}` : "", `contract-${id}`, {
    id,
    enabled: editing
  });
  const create = usePostRequest({ url: "contracts", queryKey: "contracts" });
  const update = usePatchRequest<ContractPayload>({ url: `contracts/${id}`, queryKey: "contracts" });
  const item = data?.data;

  const form = useForm<ContractFormInput, unknown, ContractFormOutput>({
    resolver: zodResolver(contractSchema),
    defaultValues: {
      tenant_id: "",
      project_id: "",
      supplier_id: "",
      number: "",
      title: "",
      description: "",
      status: "DRAFT",
      currency_code: "USD",
      contract_date: "",
      start_date: "",
      end_date: "",
      contract_value: 0,
      retention_percent: 0,
      payment_terms: "",
      scope_of_work: "",
      notes: "",
      created_by: ""
    }
  });

  useEffect(() => {
    if (!item) return;
    form.reset({
      tenant_id: item.tenant_id,
      project_id: item.project_id ?? "",
      supplier_id: item.supplier_id ?? "",
      number: item.number,
      title: item.title,
      description: item.description ?? "",
      status: item.status,
      currency_code: item.currency_code,
      contract_date: item.contract_date?.slice(0, 10) ?? "",
      start_date: item.start_date?.slice(0, 10) ?? "",
      end_date: item.end_date?.slice(0, 10) ?? "",
      contract_value: item.contract_value,
      retention_percent: item.retention_percent,
      payment_terms: item.payment_terms ?? "",
      scope_of_work: item.scope_of_work ?? "",
      notes: item.notes ?? "",
      created_by: item.created_by
    });
  }, [form, item]);

  async function submit(values: ContractFormOutput) {
    const payload: ContractPayload = {
      ...values,
      id: item?.id ?? id ?? "",
      project_id: values.project_id || undefined,
      supplier_id: values.supplier_id || undefined,
      contract_date: values.contract_date || undefined,
      start_date: values.start_date || undefined,
      end_date: values.end_date || undefined
    };
    try {
      if (id) await update.mutateAsync(payload);
      else await create.mutateAsync(payload);
      notifySuccess(`Contract ${editing ? "updated" : "created"}`);
      await navigate({ to: "/dashboard/contracts" });
    } catch (error) {
      notifyError(error instanceof Error ? error.message : "Contract could not be saved");
    }
  }

  if (editing && isLoading) return <p className="text-muted-foreground text-sm">Loading contract...</p>;
  if (editing && (isError || !data?.data))
    return <p className="text-destructive text-sm">Could not load this contract.</p>;

  return (
    <FeatureLayout
      icon="contracts"
      title={editing ? "Edit contract" : "Create contract"}
      description="Contract agreements and scope of work"
      className="max-w-3xl space-y-5">
      <Form {...form}>
        <form noValidate onSubmit={form.handleSubmit(submit)} className="grid gap-4 sm:grid-cols-2">
          <FormField
            control={form.control}
            name="number"
            render={({ field }) => (
              <FormItem className="space-y-1.5">
                <FormLabel>Contract number *</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="title"
            render={({ field }) => (
              <FormItem className="space-y-1.5">
                <FormLabel>Title *</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="tenant_id"
            render={({ field }) => (
              <FormItem className="space-y-1.5">
                <FormLabel>Tenant ID *</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="project_id"
            render={({ field }) => (
              <FormItem className="space-y-1.5">
                <FormLabel>Project ID</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="supplier_id"
            render={({ field }) => (
              <FormItem className="space-y-1.5">
                <FormLabel>Supplier ID</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="currency_code"
            render={({ field }) => (
              <FormItem className="space-y-1.5">
                <FormLabel>Currency *</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="contract_date"
            render={({ field }) => (
              <FormItem className="space-y-1.5">
                <FormLabel>Contract date</FormLabel>
                <FormControl>
                  <Input {...field} type="date" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="start_date"
            render={({ field }) => (
              <FormItem className="space-y-1.5">
                <FormLabel>Start date</FormLabel>
                <FormControl>
                  <Input {...field} type="date" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="end_date"
            render={({ field }) => (
              <FormItem className="space-y-1.5">
                <FormLabel>End date</FormLabel>
                <FormControl>
                  <Input {...field} type="date" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="contract_value"
            render={({ field }) => (
              <FormItem className="space-y-1.5">
                <FormLabel>Contract value</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    type="number"
                    min="0"
                    step="0.01"
                    value={field.value ?? 0}
                    onChange={(event) => field.onChange(event.target.valueAsNumber)}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="retention_percent"
            render={({ field }) => (
              <FormItem className="space-y-1.5">
                <FormLabel>Retention percent</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    type="number"
                    min="0"
                    max="100"
                    step="0.01"
                    value={field.value ?? 0}
                    onChange={(event) => field.onChange(event.target.valueAsNumber)}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="created_by"
            render={({ field }) => (
              <FormItem className="space-y-1.5">
                <FormLabel>Created by *</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="status"
            render={({ field }) => (
              <FormItem className="space-y-1.5">
                <FormLabel>Status</FormLabel>
                <FormControl>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {["DRAFT", "ACTIVE", "SUSPENDED", "COMPLETED", "TERMINATED", "CANCELLED"].map((status) => (
                        <SelectItem key={status} value={status}>
                          {status}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="payment_terms"
            render={({ field }) => (
              <FormItem className="space-y-1.5 sm:col-span-2">
                <FormLabel>Payment terms</FormLabel>
                <FormControl>
                  <Textarea {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="scope_of_work"
            render={({ field }) => (
              <FormItem className="space-y-1.5 sm:col-span-2">
                <FormLabel>Scope of work</FormLabel>
                <FormControl>
                  <Textarea {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="description"
            render={({ field }) => (
              <FormItem className="space-y-1.5 sm:col-span-2">
                <FormLabel>Description</FormLabel>
                <FormControl>
                  <Textarea {...field} />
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
                  <Textarea {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <div className="flex gap-2 sm:col-span-2">
            <Button type="submit" disabled={create.isPending || update.isPending}>
              {editing ? "Save changes" : "Create contract"}
            </Button>
            <Button type="button" variant="outline" onClick={() => void navigate({ to: "/dashboard/contracts" })}>
              Cancel
            </Button>
          </div>
        </form>
      </Form>
    </FeatureLayout>
  );
}

export function ContractEditPage() {
  const { id } = useParams({ from: "/dashboard/contracts/$id" });
  return <ContractFormPage id={id} />;
}
