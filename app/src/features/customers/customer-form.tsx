import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate, useParams } from "@tanstack/react-router";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import useGetRequest from "@/hooks/use-get-request";
import usePatchRequest from "@/hooks/use-patch-request";
import usePostRequest from "@/hooks/use-post-request";
import { customerSchema } from "@/lib/form-schemas";
import { notifyError, notifySuccess } from "@/lib/utils";
import type { Customer, CustomerPayload } from "@/types";

const fields: Array<{
  name:
    | "first_name"
    | "other_name"
    | "email_address"
    | "phone_number"
    | "street_address"
    | "alternative_street_address"
    | "city"
    | "province"
    | "postal_code";
  label: string;
  required?: boolean;
  type?: string;
}> = [
  { name: "first_name", label: "First name", required: true },
  { name: "other_name", label: "Last name", required: true },
  { name: "email_address", label: "Email address", required: true, type: "email" },
  { name: "phone_number", label: "Telephone number", type: "tel" },
  { name: "street_address", label: "Address", required: true },
  { name: "alternative_street_address", label: "Address line 2" },
  { name: "city", label: "Town / city" },
  { name: "province", label: "County / province" },
  { name: "postal_code", label: "Postcode" }
] as const;

type CustomerFormInput = z.input<typeof customerSchema>;
type CustomerFormValues = z.output<typeof customerSchema>;

export function CustomerForm({ number }: { number?: string }) {
  const isEditing = Boolean(number);
  const navigate = useNavigate();
  const { data, isLoading, isError } = useGetRequest<Customer>(
    number ? `customers/${number}` : "",
    `customer-${number}`,
    { number, enabled: isEditing }
  );
  const createCustomer = usePostRequest({ url: "customers", queryKey: "customers" });
  const updateCustomer = usePatchRequest<CustomerPayload>({ url: `customers/${number}`, queryKey: "customers" });
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting }
  } = useForm<CustomerFormInput, unknown, CustomerFormValues>({
    resolver: zodResolver(customerSchema),
    defaultValues: {
      first_name: "",
      other_name: "",
      email_address: "",
      phone_number: "",
      street_address: "",
      alternative_street_address: "",
      city: "",
      province: "",
      postal_code: "",
      status: "ACTIVE"
    }
  });

  useEffect(() => {
    if (!data?.data) return;
    reset({
      first_name: data.data.first_name ?? "",
      other_name: data.data.other_name ?? "",
      email_address: data.data.email_address ?? "",
      phone_number: data.data.phone_number ?? "",
      street_address: data.data.street_address ?? "",
      alternative_street_address: data.data.alternative_street_address ?? "",
      city: data.data.city ?? "",
      province: data.data.province ?? "",
      postal_code: data.data.postal_code ?? "",
      status: data.data.status === "INACTIVE" ? "INACTIVE" : "ACTIVE"
    });
  }, [data, reset]);

  async function saveCustomer(payload: CustomerPayload) {
    try {
      if (number) {
        await updateCustomer.mutateAsync(payload);
        notifySuccess("Customer updated");
      } else {
        await createCustomer.mutateAsync(payload);
        notifySuccess("Customer created");
      }
      await navigate({ to: "/dashboard/customers" });
    } catch {
      notifyError(`Customer could not be ${isEditing ? "updated" : "created"}`);
    }
  }

  const onSubmit = async (values: CustomerFormValues) => {
    await saveCustomer({
      ...values,
      status: number ? values.status : undefined
    });
  };

  if (isEditing && isLoading) return <p className="text-muted-foreground text-sm">Loading customer...</p>;
  if (isEditing && (isError || !data?.data))
    return <p className="text-destructive text-sm">Could not load this customer.</p>;

  return (
    <section className="max-w-3xl space-y-5">
      <header>
        <h1 className="text-xl font-semibold">{isEditing ? "Edit customer" : "Create customer"}</h1>
        <p className="text-muted-foreground mt-1 text-sm">Enter the customer’s contact and address details.</p>
      </header>
      <form key={number ?? "new-customer"} className="space-y-6" onSubmit={handleSubmit(onSubmit)}>
        <div className="grid gap-4 sm:grid-cols-2">
          {fields.map(({ name, label, required, type }) => (
            <div key={name} className="space-y-1.5">
              <Label htmlFor={name}>
                {label}
                {required && <span className="text-destructive"> *</span>}
              </Label>
              <Input id={name} type={type ?? "text"} aria-invalid={Boolean(errors[name])} {...register(name)} />
              {errors[name] && (
                <p role="alert" className="text-destructive text-xs">
                  {errors[name]?.message}
                </p>
              )}
            </div>
          ))}
          {isEditing && (
            <div className="space-y-1.5">
              <Label htmlFor="status">Status</Label>
              <Controller
                name="status"
                control={control}
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger id="status" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ACTIVE">Active</SelectItem>
                      <SelectItem value="INACTIVE">Inactive</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
          )}
        </div>
        <div className="flex gap-2">
          <Button type="submit" disabled={isSubmitting || createCustomer.isPending || updateCustomer.isPending}>
            {isEditing ? "Save changes" : "Create customer"}
          </Button>
          <Button type="button" variant="outline" onClick={() => navigate({ to: "/dashboard/customers" })}>
            Cancel
          </Button>
        </div>
      </form>
    </section>
  );
}

export function CustomerEditPage() {
  const { id } = useParams({ from: "/dashboard/customers/edit/$id" });
  return <CustomerForm number={id} />;
}
