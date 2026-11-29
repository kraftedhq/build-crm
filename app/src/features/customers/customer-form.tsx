import type { SubmitEvent } from "react";
import { useNavigate, useParams } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import useGetRequest from "@/hooks/use-get-request";
import usePatchRequest from "@/hooks/use-patch-request";
import usePostRequest from "@/hooks/use-post-request";
import { notifyError, notifySuccess } from "@/lib/utils";
import type { Customer, CustomerPayload } from "@/types";

const fields: Array<{ name: keyof CustomerPayload; label: string; required?: boolean; type?: string }> = [
  { name: "first_name", label: "First name", required: true },
  { name: "other_name", label: "Last name", required: true },
  { name: "email_address", label: "Email address", required: true, type: "email" },
  { name: "phone_number", label: "Telephone number", type: "tel" },
  { name: "street_address", label: "Address", required: true },
  { name: "alternative_street_address", label: "Address line 2" },
  { name: "city", label: "Town / city" },
  { name: "province", label: "County / province" },
  { name: "postal_code", label: "Postcode" }
];

export function CustomerFormPage({ number }: { number?: string }) {
  const isEditing = Boolean(number);
  const navigate = useNavigate();
  const { data, isLoading, isError } = useGetRequest<Customer>(
    number ? `customers/${number}` : "",
    `customer-${number}`,
    { number, enabled: isEditing }
  );
  const createCustomer = usePostRequest({ url: "customers", queryKey: "customers" });
  const updateCustomer = usePatchRequest<CustomerPayload>({ url: `customers/${number}`, queryKey: "customers" });

  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const value = (name: string) => String(formData.get(name) ?? "").trim();
    const payload: CustomerPayload = {
      first_name: value("first_name"),
      other_name: value("other_name"),
      email_address: value("email_address"),
      phone_number: value("phone_number"),
      street_address: value("street_address"),
      alternative_street_address: value("alternative_street_address"),
      city: value("city"),
      province: value("province"),
      postal_code: value("postal_code"),
      ...(number ? { status: value("status") || "ACTIVE" } : {})
    };
    void saveCustomer(payload);
  }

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

  if (isEditing && isLoading) return <p className="text-muted-foreground text-sm">Loading customer...</p>;
  if (isEditing && (isError || !data?.data))
    return <p className="text-destructive text-sm">Could not load this customer.</p>;

  return (
    <section className="max-w-3xl space-y-5">
      <header>
        <h1 className="text-xl font-semibold">{isEditing ? "Edit customer" : "Create customer"}</h1>
        <p className="text-muted-foreground mt-1 text-sm">Enter the customer’s contact and address details.</p>
      </header>
      <form key={number ?? "new-customer"} className="space-y-6" onSubmit={submit}>
        <div className="grid gap-4 sm:grid-cols-2">
          {fields.map(({ name, label, required, type }) => (
            <div key={name} className="space-y-1.5">
              <Label htmlFor={name}>
                {label}
                {required && <span className="text-destructive"> *</span>}
              </Label>
              <Input
                id={name}
                name={name}
                type={type ?? "text"}
                required={required}
                defaultValue={data?.data?.[name] ?? ""}
              />
            </div>
          ))}
          {isEditing && (
            <div className="space-y-1.5">
              <Label htmlFor="status">Status</Label>
              <Select name="status" defaultValue={data?.data?.status ?? "ACTIVE"}>
                <SelectTrigger id="status" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ACTIVE">Active</SelectItem>
                  <SelectItem value="INACTIVE">Inactive</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}
        </div>
        <div className="flex gap-2">
          <Button type="submit" disabled={createCustomer.isPending || updateCustomer.isPending}>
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
  const { number } = useParams({ from: "/dashboard/customers/edit/$number" });
  return <CustomerFormPage number={number} />;
}
