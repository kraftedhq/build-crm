import type { SubmitEvent } from "react";
import { useNavigate, useParams } from "@tanstack/react-router";
import { FeatureLayout } from "@/components/layouts/feature-layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import useGetRequest from "@/hooks/use-get-request";
import usePatchRequest from "@/hooks/use-patch-request";
import usePostRequest from "@/hooks/use-post-request";
import { notifyError, notifySuccess } from "@/lib/utils";
import type { Supplier, SupplierPayload } from "@/types";

const fields: Array<{ name: keyof SupplierPayload; label: string; required?: boolean; type?: string }> = [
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

export function SupplierForm({ number }: { number?: string }) {
  const isEditing = Boolean(number);
  const navigate = useNavigate();
  const { data, isLoading, isError } = useGetRequest<Supplier>(
    number ? `suppliers/${number}` : "",
    `supplier-${number}`,
    { number, enabled: isEditing }
  );
  const createSupplier = usePostRequest({ url: "suppliers", queryKey: "suppliers" });
  const updateSupplier = usePatchRequest<SupplierPayload>({ url: `suppliers/${number}`, queryKey: "suppliers" });

  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const value = (name: string) => String(formData.get(name) ?? "").trim();
    const payload: SupplierPayload = {
      name: value("name"),
      contact_name: value("contact_name"),
      email_address: value("email_address"),
      phone_number: value("phone_number"),
      street_address: value("street_address"),
      city: value("city"),
      province: value("province"),
      postal_code: value("postal_code"),
      tax_number: value("tax_number"),
      status: value("status") || "ACTIVE",
      notes: value("notes")
    };
    void saveSupplier(payload);
  }

  async function saveSupplier(payload: SupplierPayload) {
    try {
      if (number) {
        await updateSupplier.mutateAsync(payload);
        notifySuccess("Supplier updated");
      } else {
        await createSupplier.mutateAsync(payload);
        notifySuccess("Supplier created");
      }
      await navigate({ to: "/dashboard/suppliers" });
    } catch {
      notifyError(`Supplier could not be ${isEditing ? "updated" : "created"}`);
    }
  }

  if (isEditing && isLoading) return <p className="text-muted-foreground text-sm">Loading supplier...</p>;
  if (isEditing && (isError || !data?.data))
    return <p className="text-destructive text-sm">Could not load this supplier.</p>;

  return (
    <FeatureLayout
      title={isEditing ? "Edit supplier" : "Add supplier"}
      description="Supplier contact, address and account details"
      className="max-w-3xl space-y-5">
      <form key={number ?? "new-supplier"} className="grid gap-4 sm:grid-cols-2" onSubmit={submit}>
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
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="notes">Notes</Label>
          <Textarea id="notes" name="notes" defaultValue={data?.data?.notes ?? ""} />
        </div>
        <div className="flex gap-2 sm:col-span-2">
          <Button type="submit" disabled={createSupplier.isPending || updateSupplier.isPending}>
            {isEditing ? "Save changes" : "Create supplier"}
          </Button>
          <Button type="button" variant="outline" onClick={() => navigate({ to: "/dashboard/suppliers" })}>
            Cancel
          </Button>
        </div>
      </form>
    </FeatureLayout>
  );
}

export function SupplierEditRoute() {
  const { number } = useParams({ from: "/dashboard/suppliers/edit/$number" });
  return <SupplierForm number={number} />;
}
