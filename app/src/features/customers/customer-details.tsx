import { Link, useParams } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import useGetRequest from "@/hooks/use-get-request";
import type { Customer, CustomerQuotation } from "@/types";

const details: Array<{ label: string; key: keyof Customer }> = [
  { label: "Customer number", key: "generated_customer_number" },
  { label: "First name", key: "first_name" },
  { label: "Last name", key: "other_name" },
  { label: "Status", key: "status" },
  { label: "Email address", key: "email_address" },
  { label: "Telephone number", key: "phone_number" },
  { label: "Address", key: "street_address" },
  { label: "Address line 2", key: "alternative_street_address" },
  { label: "Town / city", key: "city" },
  { label: "County / province", key: "province" },
  { label: "Postcode", key: "postal_code" }
];

export function CustomerDetailsPage({ number }: { number: string }) {
  const { data, isLoading, isError } = useGetRequest<Customer>(`customers/${number}`, `customer-${number}`, { number });
  const {
    data: quotations,
    isLoading: quotationsLoading,
    isError: quotationsError
  } = useGetRequest<CustomerQuotation[]>(`quotations/customers/${number}`, `customer-quotations-${number}`, { number });
  const customer = data?.data;

  if (isLoading) return <p className="text-muted-foreground text-sm">Loading customer...</p>;
  if (isError || !customer) return <p className="text-destructive text-sm">Could not load this customer.</p>;

  return (
    <section className="space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-muted-foreground text-sm">
            Customer {customer.generated_customer_number || customer.number}
          </p>
          <h1 className="text-xl font-semibold">
            {customer.name || `${customer.first_name} ${customer.other_name}`.trim()}
          </h1>
        </div>
        <Button asChild variant="outline">
          <Link to="/dashboard/customers/edit/$number" params={{ number }}>
            <span>Edit customer</span>
          </Link>
        </Button>
      </header>
      <dl className="grid gap-x-8 gap-y-5 border-t py-5 sm:grid-cols-2 lg:grid-cols-3">
        {details.map(({ label, key }) => (
          <div key={key}>
            <dt className="text-muted-foreground text-sm">{label}</dt>
            <dd className="mt-1 text-sm font-medium wrap-break-word">{customer[key] || "—"}</dd>
          </div>
        ))}
      </dl>
      <section className="space-y-3">
        <h2 className="text-base font-semibold">Quotations</h2>
        <div className="bg-background overflow-hidden rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Quotation no.</TableHead>
                <TableHead>Created</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Building</TableHead>
                <TableHead>Dimensions</TableHead>
                <TableHead>Total</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {quotationsLoading && (
                <TableRow>
                  <TableCell colSpan={6} className="text-muted-foreground h-20 text-center">
                    Loading quotations...
                  </TableCell>
                </TableRow>
              )}
              {quotationsError && (
                <TableRow>
                  <TableCell colSpan={6} className="text-destructive h-20 text-center">
                    Could not load quotations.
                  </TableCell>
                </TableRow>
              )}
              {!quotationsLoading && !quotationsError && (quotations?.data ?? []).length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="text-muted-foreground h-20 text-center">
                    No quotations for this customer.
                  </TableCell>
                </TableRow>
              )}
              {!quotationsError &&
                quotations?.data?.map((quotation) => (
                  <TableRow key={quotation.number}>
                    <TableCell className="font-medium">{quotation.generated_quotation_number}</TableCell>
                    <TableCell>{quotation.created_at?.slice(0, 10) || "—"}</TableCell>
                    <TableCell>{quotation.status}</TableCell>
                    <TableCell>{quotation.building_type}</TableCell>
                    <TableCell>
                      {quotation.no_of_bays * quotation.bay_size} m × {quotation.building_width}{" "}
                      {quotation.building_width_units} × {quotation.building_height} {quotation.building_height_units}
                    </TableCell>
                    <TableCell>
                      {new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" }).format(
                        quotation.quotation_total ?? 0
                      )}
                    </TableCell>
                  </TableRow>
                ))}
            </TableBody>
          </Table>
        </div>
      </section>
    </section>
  );
}

export function CustomerDetailsRoutePage() {
  const { number } = useParams({ from: "/dashboard/customers/$number" });
  return <CustomerDetailsPage number={number} />;
}
