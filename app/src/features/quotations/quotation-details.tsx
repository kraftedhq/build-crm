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

  return (
    <section className="max-w-4xl space-y-5">
      <header>
        <h1 className="text-xl font-semibold">
          {quotation.generated_quotation_number || quotation.quotation_number || "Quotation"}
        </h1>
        <p className="text-muted-foreground mt-1 text-sm">Quotation details</p>
      </header>

      <div className="grid gap-4 rounded-md border p-5 sm:grid-cols-2">
        <Detail label="Customer" value={customerName(quotation)} />
        <Detail label="Status" value={quotation.status} />
        <Detail label="Email" value={quotation.email_address} />
        <Detail label="Phone" value={quotation.phone_number} />
        <Detail
          label="Address"
          value={[quotation.street_address, quotation.city, quotation.province, quotation.postal_code]
            .filter(Boolean)
            .join(", ")}
        />
        <Detail label="Created" value={quotation.created_at?.slice(0, 10)} />
        <Detail label="Updated" value={quotation.updated_at?.slice(0, 10)} />
      </div>

      <Button asChild variant="outline">
        <Link to="/dashboard/quotations">Back to quotations</Link>
      </Button>
    </section>
  );
}

function Detail({ label, value }: { label: string; value?: string }) {
  return (
    <div>
      <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">{label}</p>
      <p className="mt-1 text-sm">{value || "—"}</p>
    </div>
  );
}

export function QuotationDetailsRoutePage() {
  const { id } = useParams({ from: "/dashboard/quotations/$id" });
  return <QuotationDetailsPage id={id} />;
}
