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
import { supplierSchema } from "@/lib/form-schemas";
import { notifyError, notifySuccess } from "@/lib/utils";
import type { Supplier, SupplierPayload } from "@/types";

const fields: Array<{
  name:
    | "name"
    | "contact_name"
    | "email_address"
    | "phone_number"
    | "street_address"
    | "city"
    | "province"
    | "postal_code"
    | "tax_number";
  label: string;
  required?: boolean;
  type?: string;
}> = [
  { name: "name", label: "Supplier name", required: true },
  { name: "contact_name", label: "Contact name" },
  { name: "email_address", label: "Email address", type: "email" },
  { name: "phone_number", label: "Phone number", type: "tel" },
  { name: "street_address", label: "Street address" },
  { name: "city", label: "City" },
  { name: "province", label: "Province" },
  { name: "postal_code", label: "Postal code" },
  { name: "tax_number", label: "Tax number" }
];

type SupplierFormInput = z.input<typeof supplierSchema>;
type SupplierFormValues = z.output<typeof supplierSchema>;

export function SupplierForm({ number }: { number?: string }) {
  const isEditing = Boolean(number);
  const navigate = useNavigate();
  const { data, isLoading, isError } = useGetRequest<Supplier>(
    number ? `suppliers/${number}` : "",
    `supplier-${number}`,
    { number, enabled: isEditing, queryKey: "supplier" }
  );
  const createSupplier = usePostRequest({ url: "suppliers", queryKey: "suppliers" });
  const updateSupplier = usePatchRequest<SupplierPayload>({ url: `suppliers/${number}`, queryKey: "suppliers" });
  const form = useForm<SupplierFormInput, unknown, SupplierFormValues>({
    resolver: zodResolver(supplierSchema),
    defaultValues: {
      name: "",
      contact_name: "",
      email_address: "",
      phone_number: "",
      street_address: "",
      city: "",
      province: "",
      postal_code: "",
      tax_number: "",
      status: "ACTIVE",
      notes: ""
    }
  });

  useEffect(() => {
    if (data?.data)
      form.reset({
        name: data.data.name ?? "",
        contact_name: data.data.contact_name ?? "",
        email_address: data.data.email_address ?? "",
        phone_number: data.data.phone_number ?? "",
        street_address: data.data.street_address ?? "",
        city: data.data.city ?? "",
        province: data.data.province ?? "",
        postal_code: data.data.postal_code ?? "",
        tax_number: data.data.tax_number ?? "",
        status: data.data.status === "INACTIVE" ? "INACTIVE" : "ACTIVE",
        notes: data.data.notes ?? ""
      });
  }, [data, form]);

  async function saveSupplier(payload: SupplierPayload) {
    try {
      if (number) {
        await updateSupplier.mutateAsync(payload);
        notifySuccess("Supplier updated");
      } else {
        await createSupplier.mutateAsync(payload);
        notifySuccess("Supplier created");
      }
      form.reset();
    } catch {
      notifyError(`Supplier could not be ${isEditing ? "updated" : "created"}`);
    }
  }

  async function submit(values: SupplierFormValues) {
    await saveSupplier(values);
  }

  if (isEditing && isLoading) return <p className="text-muted-foreground text-sm">Loading supplier...</p>;
  if (isEditing && (isError || !data?.data))
    return <p className="text-destructive text-sm">Could not load this supplier.</p>;

  return (
    <FeatureLayout
      icon="suppliers"
      title={isEditing ? "Edit supplier" : "Add supplier"}
      description="Supplier contact, address and account details"
      className="max-w-3xl space-y-5">
      <Form {...form}>
        <form
          key={number ?? "new-supplier"}
          noValidate
          onSubmit={form.handleSubmit(submit)}
          className="grid gap-4 sm:grid-cols-2">
          {fields.map(({ name, label, required, type }) => (
            <FormField
              key={name}
              control={form.control}
              name={name}
              render={({ field }) => (
                <FormItem className="space-y-1.5">
                  <FormLabel>
                    {label}
                    {required && <span className="text-destructive"> *</span>}
                  </FormLabel>
                  <FormControl>
                    <Input {...field} type={type ?? "text"} />
                  </FormControl>
                  <FormMessage className="text-xs" />
                </FormItem>
              )}
            />
          ))}

          <FormField
            control={form.control}
            name="status"
            render={({ field }) => (
              <FormItem className="space-y-1.5">
                <FormLabel>Status</FormLabel>
                <FormControl>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ACTIVE">Active</SelectItem>
                      <SelectItem value="INACTIVE">Inactive</SelectItem>
                    </SelectContent>
                  </Select>
                </FormControl>
                <FormMessage className="text-xs" />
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
                <FormMessage className="text-xs" />
              </FormItem>
            )}
          />

          <div className="flex gap-2 sm:col-span-2">
            <Button
              type="submit"
              disabled={form.formState.isSubmitting || createSupplier.isPending || updateSupplier.isPending}>
              {isEditing ? "Save changes" : "Create supplier"}
            </Button>
            <Button type="button" variant="outline" onClick={() => void navigate({ to: "/dashboard/suppliers" })}>
              Cancel
            </Button>
          </div>
        </form>
      </Form>
    </FeatureLayout>
  );
}

export function SupplierEditRoute() {
  const { id } = useParams({ from: "/dashboard/suppliers/edit/$id" });
  return <SupplierForm number={id} />;
}
