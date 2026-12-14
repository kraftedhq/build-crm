import { Link, useParams } from "@tanstack/react-router";
import { Ellipsis, Pencil, Plus, X } from "lucide-react";
import {
  type EntityDetailItem,
  EntityDetailsGrid,
  EntityDetailsHeader,
  EntityDetailsPageLayout,
  EntityDetailsSection,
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
import { formatCurrency } from "@/lib/utils";
import type { Contract } from "@/types";

const formatDate = (date?: string | null) => (date ? new Date(date).toLocaleDateString() : "—");

const richTextClassName =
  "text-muted-foreground text-sm [&_h1]:text-2xl [&_h1]:font-bold [&_h2]:text-xl [&_h2]:font-bold [&_h3]:text-lg [&_h3]:font-semibold [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:my-1 [&_strong]:font-bold [&_u]:underline [&_ul]:list-disc [&_ul]:pl-5";

export function ContractDetailsPage({ id }: { id: string }) {
  const { data: contractList } = useGetRequest<Contract[]>("contracts?per_page=100", "contract-options", {
    queryKey: "contracts"
  });
  const { data, isLoading, isError } = useGetRequest<Contract>(`contracts/${id}`, `contract-${id}`, {
    id,
    queryKey: "contract"
  });
  const contract = data?.data;

  if (isLoading) return <p className="text-muted-foreground text-sm">Loading contract...</p>;
  if (isError || !contract) return <p className="text-destructive text-sm">Could not load this contract.</p>;

  const customerName = contract.customer
    ? [contract.customer.name, contract.customer.first_name, contract.customer.other_name]
        .filter((value, index, values) => value && values.indexOf(value) === index)
        .join(" ")
    : "—";

  const details: EntityDetailItem[] = [
    { label: "Contract number", value: contract.number || "—" },
    { label: "Status", value: contract.status },
    { label: "Customer", value: customerName },
    { label: "Project", value: contract.project?.name || "—" },
    { label: "Supplier", value: contract.supplier?.name || "—" },
    { label: "Contract date", value: formatDate(contract.contract_date) },
    { label: "Start date", value: formatDate(contract.start_date) },
    { label: "End date", value: formatDate(contract.end_date) },
    { label: "Contract value", value: formatCurrency(contract.contract_value || 0) },
    { label: "Retention", value: `${contract.retention_percent || 0}%` },
    { label: "Created", value: formatDate(contract.created_at) }
  ];

  const sidebarActions = (
    <>
      <Button asChild size="icon" className="size-8" aria-label="Add contract">
        <Link to="/dashboard/contracts/create">
          <Plus className="size-4" aria-hidden="true" />
        </Link>
      </Button>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button type="button" size="icon" variant="outline" className="size-8" aria-label="More contract options">
            <Ellipsis className="size-4" aria-hidden="true" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem asChild>
            <Link to="/dashboard/contracts">View all contracts</Link>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );

  const headerActions = (
    <>
      <Button asChild variant="outline" size="sm" className="h-8 px-3 text-[13px] font-medium shadow-none">
        <Link to="/dashboard/contracts/edit/$id" params={{ id }}>
          <Pencil className="mr-1.5 size-3.5" aria-hidden="true" />
          Edit
        </Link>
      </Button>
      <span className="bg-border mx-1 hidden h-5 w-px sm:block" aria-hidden="true" />
      <Button asChild variant="ghost" size="icon" className="text-muted-foreground size-8" aria-label="Close contract">
        <Link to="/dashboard/contracts">
          <X className="size-4" aria-hidden="true" />
        </Link>
      </Button>
    </>
  );

  return (
    <EntityDetailsPageLayout
      sidebar={
        <EntityDetailsSidebar
          title="All Contracts"
          items={contractList?.data ?? []}
          getItemKey={(item) => item.id}
          renderItem={(item) => (
            <Link
              to="/dashboard/contracts/$id"
              params={{ id: item.id }}
              aria-current={item.id === id ? "page" : undefined}
              className={`border-border/70 hover:bg-muted/60 block border-b px-3 py-2.5 last:border-b-0 ${
                item.id === id ? "bg-muted/70" : ""
              }`}>
              <span className="block truncate text-sm font-medium">{item.title}</span>
              <span className="text-muted-foreground mt-1 block text-xs">{item.number || "No contract number"}</span>
            </Link>
          )}
          actions={sidebarActions}
          emptyMessage="No contracts found."
        />
      }
      header={
        <EntityDetailsHeader
          title={contract.title}
          identifier={contract.number || contract.id}
          actions={headerActions}
        />
      }>
      <EntityDetailsGrid items={details} />
      {contract.description && (
        <EntityDetailsSection title="Description" className="space-y-2 border-t pt-5">
          <div className={richTextClassName} dangerouslySetInnerHTML={{ __html: contract.description }} />
        </EntityDetailsSection>
      )}
      {contract.payment_terms && (
        <EntityDetailsSection title="Payment terms" className="space-y-2 border-t pt-5">
          <div className={richTextClassName} dangerouslySetInnerHTML={{ __html: contract.payment_terms }} />
        </EntityDetailsSection>
      )}
      {contract.scope_of_work && (
        <EntityDetailsSection title="Scope of work" className="space-y-2 border-t pt-5">
          <div className={richTextClassName} dangerouslySetInnerHTML={{ __html: contract.scope_of_work }} />
        </EntityDetailsSection>
      )}
      {contract.notes && (
        <EntityDetailsSection title="Notes" className="space-y-2 border-t pt-5">
          <div className={richTextClassName} dangerouslySetInnerHTML={{ __html: contract.notes }} />
        </EntityDetailsSection>
      )}
    </EntityDetailsPageLayout>
  );
}

export function ContractDetailsRoutePage() {
  const { id } = useParams({ from: "/dashboard/contracts/$id" });
  return <ContractDetailsPage id={id} />;
}
