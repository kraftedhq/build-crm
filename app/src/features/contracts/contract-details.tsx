import { Link, useParams } from "@tanstack/react-router";
import { Pencil } from "lucide-react";
import { FeatureLayout } from "@/components/layouts/feature-layout";
import { Button } from "@/components/ui/button";
import useGetRequest from "@/hooks/use-get-request";
import { formatCurrency } from "@/lib/utils";
import type { Contract } from "@/types";

const formatDate = (date?: string | null) => (date ? new Date(date).toLocaleDateString() : "—");

const richTextClassName =
  "text-muted-foreground text-sm [&_h1]:text-2xl [&_h1]:font-bold [&_h2]:text-xl [&_h2]:font-bold [&_h3]:text-lg [&_h3]:font-semibold [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:my-1 [&_strong]:font-bold [&_u]:underline [&_ul]:list-disc [&_ul]:pl-5";

export function ContractDetailsPage({ id }: { id: string }) {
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

  const details = [
    ["Contract number", contract.number || "—"],
    ["Status", contract.status],
    ["Customer", customerName],
    ["Project", contract.project?.name || "—"],
    ["Supplier", contract.supplier?.name || "—"],
    ["Currency", contract.currency_code || "—"],
    ["Contract date", formatDate(contract.contract_date)],
    ["Start date", formatDate(contract.start_date)],
    ["End date", formatDate(contract.end_date)],
    ["Contract value", formatCurrency(contract.contract_value || 0)],
    ["Retention", `${contract.retention_percent || 0}%`],
    ["Created", formatDate(contract.created_at)]
  ];

  return (
    <FeatureLayout
      icon="contracts"
      title={contract.title}
      description="Contract details"
      action={
        <Button asChild variant="outline">
          <Link to="/dashboard/contracts/edit/$id" params={{ id }}>
            <Pencil aria-hidden="true" />
            Edit contract
          </Link>
        </Button>
      }>
      <dl className="grid gap-x-8 gap-y-5 border-t py-5 sm:grid-cols-2 lg:grid-cols-3">
        {details.map(([label, value]) => (
          <div key={label}>
            <dt className="text-muted-foreground text-sm">{label}</dt>
            <dd className="mt-1 text-sm font-medium wrap-break-word">{value}</dd>
          </div>
        ))}
      </dl>
      {contract.description && (
        <section className="space-y-2 border-t py-5">
          <h2 className="text-base font-semibold">Description</h2>
          <div className={richTextClassName} dangerouslySetInnerHTML={{ __html: contract.description }} />
        </section>
      )}
      {contract.payment_terms && (
        <section className="space-y-2 border-t py-5">
          <h2 className="text-base font-semibold">Payment terms</h2>
          <div className={richTextClassName} dangerouslySetInnerHTML={{ __html: contract.payment_terms }} />
        </section>
      )}
      {contract.scope_of_work && (
        <section className="space-y-2 border-t py-5">
          <h2 className="text-base font-semibold">Scope of work</h2>
          <div className={richTextClassName} dangerouslySetInnerHTML={{ __html: contract.scope_of_work }} />
        </section>
      )}
      {contract.notes && (
        <section className="space-y-2 border-t py-5">
          <h2 className="text-base font-semibold">Notes</h2>
          <div className={richTextClassName} dangerouslySetInnerHTML={{ __html: contract.notes }} />
        </section>
      )}
    </FeatureLayout>
  );
}

export function ContractDetailsRoutePage() {
  const { id } = useParams({ from: "/dashboard/contracts/$id" });
  return <ContractDetailsPage id={id} />;
}
