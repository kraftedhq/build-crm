import { Link, useParams } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import useGetRequest from "@/hooks/use-get-request";
import type { Quotation } from "@/types";

export function customerName(quotation: Quotation) {
  const customer = quotation.customer_details;
  const name = [quotation.first_name, quotation.other_name].filter(Boolean).join(" ").trim();
  const relationName = customer ? [customer.first_name, customer.other_name].filter(Boolean).join(" ").trim() : "";
  return name || relationName || quotation.customer || "—";
}

export function QuotationDetailsPage({ id }: { id: string }) {
  const { data, isLoading, isError } = useGetRequest<Quotation>(`quotations/${id}`, `quotation-${id}`, {
    id,
    queryKey: "quotation"
  });
  const quotation = data?.data;

  if (isLoading) return <p className="text-muted-foreground text-sm">Loading quotation...</p>;
  if (isError || !quotation) return <p className="text-destructive text-sm">Could not load this quotation.</p>;

  const quotationNumber = quotation.generated_quotation_number || quotation.number || "—";
  const address = [quotation.street_address, quotation.city, quotation.province, quotation.postal_code]
    .filter(Boolean)
    .join(", ");
  const details = [
    ["Quotation number", quotationNumber],
    ["Customer", customerName(quotation)],
    ["Status", quotation.status || "—"],
    ["Email address", quotation.email_address || "—"],
    ["Telephone number", quotation.phone_number || "—"],
    ["Address", address || "—"],
    ["Created", quotation.created_at?.slice(0, 10) || "—"],
    ["Updated", quotation.updated_at?.slice(0, 10) || "—"]
  ];

  return (
    <section className="space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-muted-foreground text-sm">Quotation {quotationNumber}</p>
          <h1 className="text-xl font-semibold">{customerName(quotation)}</h1>
        </div>
        <Button asChild variant="outline">
          <Link to="/dashboard/quotations">Back to quotations</Link>
        </Button>
      </header>

      <dl className="grid gap-x-8 gap-y-5 border-t py-5 sm:grid-cols-2 lg:grid-cols-3">
        {details.map(([label, value]) => (
          <div key={label}>
            <dt className="text-muted-foreground text-sm">{label}</dt>
            <dd className="mt-1 text-sm font-medium wrap-break-word">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export function QuotationDetailsRoutePage() {
  const { id } = useParams({ from: "/dashboard/quotations/$id" });
  return <QuotationDetailsPage id={id} />;
}
