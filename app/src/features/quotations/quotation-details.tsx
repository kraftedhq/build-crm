import { Link, useParams } from "@tanstack/react-router";
import { Ellipsis, Plus, X } from "lucide-react";
import {
  type EntityDetailItem,
  EntityDetailsGrid,
  EntityDetailsHeader,
  EntityDetailsPageLayout,
  EntityDetailsSidebar
} from "@/components/entity-details";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import useGetRequest from "@/hooks/use-get-request";
import type { Quotation } from "@/types";

export function customerName(quotation: Quotation) {
  const customer = quotation.customer_details;
  const name = [quotation.first_name, quotation.other_name].filter(Boolean).join(" ").trim();
  const relationName = customer ? [customer.first_name, customer.other_name].filter(Boolean).join(" ").trim() : "";
  return name || relationName || quotation.customer || "—";
}

export function QuotationDetailsPage({ id }: { id: string }) {
  const { data: quotationList } = useGetRequest<Quotation[]>("quotations?per_page=100", "quotation-options", {
    queryKey: "quotations"
  });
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
  const details: EntityDetailItem[] = [
    { label: "Quotation number", value: quotationNumber },
    { label: "Customer", value: customerName(quotation) },
    { label: "Status", value: quotation.status || "—" },
    { label: "Email address", value: quotation.email_address || "—" },
    { label: "Telephone number", value: quotation.phone_number || "—" },
    { label: "Address", value: address || "—" },
    { label: "Created", value: quotation.created_at?.slice(0, 10) || "—" },
    { label: "Updated", value: quotation.updated_at?.slice(0, 10) || "—" }
  ];

  const sidebarActions = (
    <>
      <Button asChild size="icon" className="size-8" aria-label="Add quotation">
        <Link to="/dashboard/quotations/create">
          <Plus className="size-4" aria-hidden="true" />
        </Link>
      </Button>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button type="button" size="icon" variant="outline" className="size-8" aria-label="More quotation options">
            <Ellipsis className="size-4" aria-hidden="true" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem asChild>
            <Link to="/dashboard/quotations">View all quotations</Link>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );

  const headerActions = (
    <>
      <span className="bg-border mx-1 hidden h-5 w-px sm:block" aria-hidden="true" />
      <Button asChild variant="ghost" size="icon" className="text-muted-foreground size-8" aria-label="Close quotation">
        <Link to="/dashboard/quotations">
          <X className="size-4" aria-hidden="true" />
        </Link>
      </Button>
    </>
  );

  return (
    <EntityDetailsPageLayout
      sidebar={
        <EntityDetailsSidebar
          title="All Quotations"
          items={quotationList?.data ?? []}
          getItemKey={(item) => item.id}
          renderItem={(item) => (
            <Link
              to="/dashboard/quotations/$id"
              params={{ id: item.id }}
              aria-current={item.id === id ? "page" : undefined}
              className={`border-border/70 hover:bg-muted/60 block border-b px-3 py-2.5 last:border-b-0 ${
                item.id === id ? "bg-muted/70" : ""
              }`}>
              <span className="block truncate text-sm font-medium">
                {item.generated_quotation_number || item.number || "Untitled quotation"}
              </span>
              <span className="text-muted-foreground mt-1 block text-xs">{customerName(item)}</span>
            </Link>
          )}
          actions={sidebarActions}
          emptyMessage="No quotations found."
        />
      }
      header={
        <EntityDetailsHeader title={customerName(quotation)} identifier={quotationNumber} actions={headerActions} />
      }>
      <EntityDetailsGrid items={details} />
    </EntityDetailsPageLayout>
  );
}

export function QuotationDetailsRoutePage() {
  const { id } = useParams({ from: "/dashboard/quotations/$id" });
  return <QuotationDetailsPage id={id} />;
}
