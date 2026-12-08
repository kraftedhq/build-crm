import { Link, useParams } from "@tanstack/react-router";
import { FeatureLayout } from "@/components/layouts/feature-layout";
import { Button } from "@/components/ui/button";
import useGetRequest from "@/hooks/use-get-request";
import type { Supplier } from "@/types";

const details: Array<{ label: string; key: keyof Supplier }> = [
  { label: "Status", key: "status" },
  { label: "Contact name", key: "contact_name" },
  { label: "Email address", key: "email_address" },
  { label: "Phone number", key: "phone_number" },
  { label: "Street address", key: "street_address" },
  { label: "City", key: "city" },
  { label: "Province", key: "province" },
  { label: "Postal code", key: "postal_code" },
  { label: "Tax number", key: "tax_number" },
  { label: "Notes", key: "notes" }
];

export function SupplierDetailsRoute() {
  const { id } = useParams({ from: "/dashboard/suppliers/$id" });
  const { data, isLoading, isError } = useGetRequest<Supplier>(`suppliers/${id}`, `supplier-${id}`, {
    id,
    queryKey: "supplier"
  });
  const supplier = data?.data;

  if (isLoading) return <p className="text-muted-foreground text-sm">Loading supplier...</p>;
  if (isError || !supplier) return <p className="text-destructive text-sm">Could not load this supplier.</p>;

  return (
    <FeatureLayout
      icon="suppliers"
      title={supplier.name}
      description="Supplier details"
      action={
        <Button asChild variant="outline">
          <Link to="/dashboard/suppliers/edit/$id" params={{ id }}>
            Edit supplier
          </Link>
        </Button>
      }>
      <dl className="grid gap-x-8 gap-y-5 border-t py-5 sm:grid-cols-2 lg:grid-cols-3">
        {details.map(({ label, key }) => (
          <div key={key}>
            <dt className="text-muted-foreground text-sm">{label}</dt>
            <dd className="mt-1 text-sm font-medium wrap-break-word">{supplier[key] || "—"}</dd>
          </div>
        ))}
      </dl>
    </FeatureLayout>
  );
}
