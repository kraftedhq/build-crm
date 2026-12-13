import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate, useParams } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { FeatureLayout } from "@/components/layouts/feature-layout";
import { Button } from "@/components/ui/button";
import { DatePickerSimple } from "@/components/ui/date-picker";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import useGetRequest from "@/hooks/use-get-request";
import usePatchRequest from "@/hooks/use-patch-request";
import usePostRequest from "@/hooks/use-post-request";
import { purchaseOrderSchema } from "@/lib/form-schemas";
import { getCurrencySymbol, notifyError, notifySuccess } from "@/lib/utils";
import type { Project, PurchaseOrder, PurchaseOrderPayload, Requisition, Supplier } from "@/types";

export function PurchaseOrderFormPage({ id }: { id?: string }) {
  const editing = Boolean(id);
  const navigate = useNavigate();
  const { data, isLoading, isError } = useGetRequest<PurchaseOrder>(
    id ? `purchasing/${id}` : "",
    `purchase-order-${id}`,
    { id, enabled: editing }
  );
  const {
    data: suppliersData,
    isLoading: suppliersLoading,
    isError: suppliersError
  } = useGetRequest<Supplier[]>("suppliers?per_page=100", "purchase-order-supplier-options", {
    queryKey: "suppliers"
  });
  const {
    data: requisitionsData,
    isLoading: requisitionsLoading,
    isError: requisitionsError
  } = useGetRequest<Requisition[]>("requisitions?per_page=100", "purchase-order-requisition-options", {
    queryKey: "requisitions"
  });
  const {
    data: projectsData,
    isLoading: projectsLoading,
    isError: projectsError
  } = useGetRequest<Project[]>("projects?per_page=100", "purchase-order-project-options", {
    queryKey: "projects"
  });
  const create = usePostRequest({ url: "purchasing", queryKey: "purchase_orders" });
  const update = usePatchRequest<PurchaseOrderPayload>({ url: `purchasing/${id}`, queryKey: "purchase_orders" });

  type FormInput = z.input<typeof purchaseOrderSchema>;
  type FormOutput = z.output<typeof purchaseOrderSchema>;
  const form = useForm<FormInput, unknown, FormOutput>({
    resolver: zodResolver(purchaseOrderSchema),
    defaultValues: {
      number: "",
      project_id: "",
      requisition_id: "",
      supplier_id: "",
      status: "DRAFT",
      order_date: "",
      expected_date: "",
      subtotal: 0,
      tax_total: 0,
      grand_total: 0,
      payment_terms: "",
      delivery_address: "",
      notes: ""
    }
  });

  useEffect(() => {
    const item = data?.data;
    if (editing && item) {
      form.reset({
        number: item.number ?? "",
        project_id: item.project_id ?? "",
        requisition_id: item.requisition_id ?? "",
        supplier_id: item.supplier_id ?? "",
        status: item.status,
        order_date: item.order_date?.slice(0, 10) ?? "",
        expected_date: item.expected_date?.slice(0, 10) ?? "",
        subtotal: item.subtotal,
        tax_total: item.tax_total,
        grand_total: item.grand_total,
        payment_terms: item.payment_terms ?? "",
        delivery_address: item.delivery_address ?? "",
        notes: item.notes ?? ""
      });
    }
  }, [data, editing, form]);

  async function submit(values: FormOutput) {
    const payload: PurchaseOrderPayload = {
      ...values,
      id: data?.data?.id ?? id ?? "",
      tenant_id: data?.data?.tenant_id ?? "",
      created_by: data?.data?.created_by ?? "",
      project_id: values.project_id || undefined,
      requisition_id: values.requisition_id || undefined,
      supplier_id: values.supplier_id || undefined,
      order_date: values.order_date || undefined,
      expected_date: values.expected_date || undefined
    };
    try {
      if (id) await update.mutateAsync(payload);
      else await create.mutateAsync(payload);
      notifySuccess(`Purchase order ${editing ? "updated" : "created"}`);
      form.reset();
    } catch (error) {
      notifyError(error instanceof Error ? error.message : "Purchase order could not be saved");
    }
  }

  if (editing && isLoading) return <p className="text-muted-foreground text-sm">Loading purchase order...</p>;
  if (editing && (isError || !data?.data))
    return <p className="text-destructive text-sm">Could not load this purchase order.</p>;

  return (
    <FeatureLayout
      icon="purchasing"
      title={editing ? "Edit purchase order" : "Create purchase order"}
      description="Purchase orders and supplier commitments"
      className="max-w-3xl space-y-5">
      <Form {...form}>
        <form
          key={id ?? "new-purchase-order"}
          className="grid gap-4 sm:grid-cols-2"
          onSubmit={form.handleSubmit(submit)}>
          {editing ? (
            <FormField
              control={form.control}
              name="number"
              render={({ field }) => (
                <FormItem className="space-y-1.5">
                  <FormLabel>Purchase order number</FormLabel>
                  <FormControl>
                    <Input {...field} readOnly />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          ) : null}
          <FormField
            control={form.control}
            name="supplier_id"
            render={({ field }) => (
              <FormItem className="space-y-1.5">
                <FormLabel>Supplier</FormLabel>
                <FormControl>
                  <Select
                    value={field.value || "none"}
                    onValueChange={(value) => field.onChange(value === "none" ? "" : value)}>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Choose a supplier" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">No supplier</SelectItem>
                      {!suppliersLoading &&
                        !suppliersError &&
                        (suppliersData?.data ?? []).map((supplier) => (
                          <SelectItem key={supplier.id} value={supplier.id}>
                            {supplier.name}
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                </FormControl>
                <FormMessage />
                {suppliersLoading && <p className="text-muted-foreground text-xs">Loading suppliers...</p>}
                {suppliersError && <p className="text-destructive text-xs">Could not load suppliers.</p>}
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="requisition_id"
            render={({ field }) => (
              <FormItem className="space-y-1.5">
                <FormLabel>Requisition</FormLabel>
                <FormControl>
                  <Select
                    value={field.value || "none"}
                    onValueChange={(value) => field.onChange(value === "none" ? "" : value)}>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Choose a requisition" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">No requisition</SelectItem>
                      {!requisitionsLoading &&
                        !requisitionsError &&
                        (requisitionsData?.data ?? []).map((requisition) => (
                          <SelectItem key={requisition.id} value={requisition.id}>
                            {requisition.number || requisition.id}
                            {requisition.title ? ` · ${requisition.title}` : ""}
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                </FormControl>
                <FormMessage />
                {requisitionsLoading && <p className="text-muted-foreground text-xs">Loading requisitions...</p>}
                {requisitionsError && <p className="text-destructive text-xs">Could not load requisitions.</p>}
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="project_id"
            render={({ field }) => (
              <FormItem className="space-y-1.5">
                <FormLabel>Project</FormLabel>
                <FormControl>
                  <Select
                    value={field.value || "none"}
                    onValueChange={(value) => field.onChange(value === "none" ? "" : value)}>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Choose a project" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">No project</SelectItem>
                      {!projectsLoading &&
                        !projectsError &&
                        (projectsData?.data ?? []).map((project) => (
                          <SelectItem key={project.id} value={project.id}>
                            {project.number ? `${project.number} · ${project.name}` : project.name}
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                </FormControl>
                <FormMessage />
                {projectsLoading && <p className="text-muted-foreground text-xs">Loading projects...</p>}
                {projectsError && <p className="text-destructive text-xs">Could not load projects.</p>}
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="order_date"
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <DatePickerSimple
                    label="Order date"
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
            name="expected_date"
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <DatePickerSimple
                    label="Expected date"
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
            name="subtotal"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Subtotal ({getCurrencySymbol()})</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    min="0"
                    step="0.01"
                    value={Number(field.value ?? 0)}
                    onChange={(event) => field.onChange(Number(event.target.value))}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="tax_total"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Tax total ({getCurrencySymbol()})</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    min="0"
                    step="0.01"
                    value={Number(field.value ?? 0)}
                    onChange={(event) => field.onChange(Number(event.target.value))}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="grand_total"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Grand total ({getCurrencySymbol()})</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    min="0"
                    step="0.01"
                    value={Number(field.value ?? 0)}
                    onChange={(event) => field.onChange(Number(event.target.value))}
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
                <FormItem>
                  <FormLabel>Status</FormLabel>
                  <FormControl>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {["DRAFT", "SENT", "ACKNOWLEDGED", "PARTIALLY_RECEIVED", "RECEIVED", "CANCELLED", "CLOSED"].map(
                          (status) => (
                            <SelectItem key={status} value={status}>
                              {status}
                            </SelectItem>
                          )
                        )}
                      </SelectContent>
                    </Select>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          ) : null}
          <FormField
            control={form.control}
            name="payment_terms"
            render={({ field }) => (
              <FormItem className="sm:col-span-2">
                <FormLabel>Payment terms</FormLabel>
                <FormControl>
                  <Textarea {...field} id="payment_terms" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="delivery_address"
            render={({ field }) => (
              <FormItem className="sm:col-span-2">
                <FormLabel>Delivery address</FormLabel>
                <FormControl>
                  <Textarea {...field} id="delivery_address" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="notes"
            render={({ field }) => (
              <FormItem className="sm:col-span-2">
                <FormLabel>Notes</FormLabel>
                <FormControl>
                  <Textarea {...field} id="notes" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <div className="flex gap-2 sm:col-span-2">
            <Button type="submit" disabled={create.isPending || update.isPending}>
              {editing ? "Save changes" : "Create purchase order"}
            </Button>
            <Button type="button" variant="outline" onClick={() => void navigate({ to: "/dashboard/purchase-orders" })}>
              Cancel
            </Button>
          </div>
        </form>
      </Form>
    </FeatureLayout>
  );
}

export function PurchaseOrderEditPage() {
  const { id } = useParams({ from: "/dashboard/purchase-orders/edit/$id" });
  return <PurchaseOrderFormPage id={id} />;
}
