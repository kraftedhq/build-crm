import { Link, useParams } from "@tanstack/react-router";
import { ChevronDown, Ellipsis, Paperclip, Plus, X } from "lucide-react";
import {
  type EntityDetailItem,
  EntityDetailsGrid,
  EntityDetailsHeader,
  EntityDetailsPageLayout,
  EntityDetailsSection,
  EntityDetailsSidebar
} from "@/components/entity-details";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import useGetRequest from "@/hooks/use-get-request";
import { formatCurrency } from "@/lib/utils";
import type { Customer, CustomerQuotation } from "@/types";

const customerDetailFields: Array<{ label: string; key: keyof Customer }> = [
  { label: "Customer number", key: "number" },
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

const actionButton = "h-8 px-3 text-[13px] font-medium shadow-none";
const menuItem = "text-[13px]";

function getCustomerName(customer: Customer): string {
  return customer.name || `${customer.first_name} ${customer.other_name}`.trim();
}

function buildCustomerDetails(customer: Customer): EntityDetailItem[] {
  return customerDetailFields.map(({ label, key }) => ({
    label,
    value: customer[key] || "—"
  }));
}

export function CustomerDetailsPage({ number }: { number: string }) {
  const { data: customerList } = useGetRequest<Customer[]>("customers?per_page=100", "customer-options", {
    queryKey: "customers"
  });
  const { data, isLoading, isError } = useGetRequest<Customer>(`customers/${number}`, `customer-${number}`, {
    number,
    queryKey: "customer"
  });
  const {
    data: quotations,
    isLoading: quotationsLoading,
    isError: quotationsError
  } = useGetRequest<CustomerQuotation[]>(`quotations/customers/${number}`, `customer-quotations-${number}`, {
    number,
    queryKey: "quotations"
  });
  const customer = data?.data;

  if (isLoading) return <p className="text-muted-foreground text-sm">Loading customer...</p>;
  if (isError || !customer) return <p className="text-destructive text-sm">Could not load this customer.</p>;

  const customerName = getCustomerName(customer);

  function getSidebarItemKey(item: Customer): string {
    return item.id;
  }

  function renderSidebarItem(item: Customer) {
    const isCurrent = item.id === number;

    return (
      <Link
        to="/dashboard/customers/$id"
        params={{ id: item.id }}
        aria-current={isCurrent ? "page" : undefined}
        className={`border-border/70 hover:bg-muted/60 block border-b px-3 py-2.5 last:border-b-0 ${
          isCurrent ? "bg-muted/70" : ""
        }`}>
        <span className="block truncate text-sm font-medium">{getCustomerName(item)}</span>
        <span className="text-muted-foreground mt-1 block text-xs">{item.number || "No customer number"}</span>
      </Link>
    );
  }

  const sidebarActions = (
    <>
      <Button asChild size="icon" className="size-8" aria-label="Add customer">
        <Link to="/dashboard/customers/create">
          <Plus className="size-4" aria-hidden="true" />
        </Link>
      </Button>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button type="button" size="icon" variant="outline" className="size-8" aria-label="More customer options">
            <Ellipsis className="size-4" aria-hidden="true" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem asChild>
            <Link to="/dashboard/customers">View all customers</Link>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );

  const headerActions = (
    <>
      <Button asChild variant="outline" size="sm" className={actionButton}>
        <Link to="/dashboard/customers/edit/$id" params={{ id: number }}>
          Edit
        </Link>
      </Button>

      <Button type="button" variant="outline" size="icon" className="size-8 shadow-none" aria-label="Attachments">
        <Paperclip className="size-4" aria-hidden="true" />
      </Button>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button type="button" size="sm" className={`${actionButton} gap-1.5`}>
            New Transaction
            <ChevronDown className="size-3.5 opacity-80" aria-hidden="true" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48">
          <DropdownMenuItem asChild className={menuItem}>
            <Link to="/dashboard/quotations/create">Quotation</Link>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button type="button" variant="outline" size="sm" className={`${actionButton} gap-1.5`}>
            More
            <ChevronDown className="size-3.5 opacity-60" aria-hidden="true" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-52">
          <DropdownMenuItem className={menuItem} onSelect={() => {}}>
            Mark as inactive
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem className={`${menuItem} text-destructive focus:text-destructive`} onSelect={() => {}}>
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <span className="bg-border mx-1 hidden h-5 w-px sm:block" aria-hidden="true" />

      <Button asChild variant="ghost" size="icon" className="text-muted-foreground size-8" aria-label="Close customer">
        <Link to="/dashboard/customers">
          <X className="size-4" aria-hidden="true" />
        </Link>
      </Button>
    </>
  );

  return (
    <EntityDetailsPageLayout
      sidebar={
        <EntityDetailsSidebar
          title="All Customers"
          items={customerList?.data ?? []}
          getItemKey={getSidebarItemKey}
          renderItem={renderSidebarItem}
          actions={sidebarActions}
          emptyMessage="No customers found."
        />
      }
      header={
        <EntityDetailsHeader title={customerName} identifier={customer.number || customer.id} actions={headerActions} />
      }>
      <EntityDetailsGrid items={buildCustomerDetails(customer)} />
      <EntityDetailsSection title="Quotations">
        <div className="bg-background overflow-hidden">
          <DataTable
            data={quotations?.data ?? []}
            isLoading={quotationsLoading}
            isError={quotationsError}
            loadingMessage="Loading quotations..."
            errorMessage="Could not load quotations."
            emptyMessage="No quotations for this customer."
            columns={[
              {
                header: "Quotation no.",
                accessor: "number",
                cell: (quotation) => quotation.generated_quotation_number || quotation.number || "—"
              },
              {
                header: "Created",
                accessor: "created_at",
                cell: (quotation) => quotation.created_at?.slice(0, 10) || "—"
              },
              { header: "Status", accessor: "status", cell: (quotation) => quotation.status },
              {
                header: "Total",
                accessor: "grand_total",
                cell: (quotation) => formatCurrency(quotation.quotation_total ?? 0)
              }
            ]}
          />
        </div>
      </EntityDetailsSection>
    </EntityDetailsPageLayout>
  );
}

export function CustomerDetailsRoutePage() {
  const { id } = useParams({ from: "/dashboard/customers/$id" });
  return <CustomerDetailsPage number={id} />;
}
