import { useParams } from "@tanstack/react-router";
import { MaterialPriceEditSheet } from "@/features/material-prices/material-price-edit-sheet";
import useGetRequest from "@/hooks/use-get-request";
import { formatCurrency, formatTimestamp } from "@/lib/utils";
import type { MaterialPrice } from "@/types";

export function MaterialPriceDetailsPage({ number }: { number: string }) {
  const { data, isLoading, isError } = useGetRequest<MaterialPrice>(
    `material-prices/${number}`,
    `material-price-${number}`,
    { number }
  );
  const material = data?.data;

  if (isLoading) return <p className="text-muted-foreground text-sm">Loading material price...</p>;
  if (isError || !material) return <p className="text-destructive text-sm">Could not load this material price.</p>;

  return (
    <section className="space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-muted-foreground text-sm">Material price</p>
          <h1 className="text-xl font-semibold">{material.name}</h1>
        </div>
      </header>
      <dl className="grid gap-x-8 gap-y-5 border-t py-5 sm:grid-cols-2 lg:grid-cols-3">
        <div>
          <dt className="text-muted-foreground text-sm">Name</dt>
          <dd className="mt-1 text-sm font-medium">{material.name}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground text-sm">Unit cost</dt>
          <dd className="mt-1 text-sm font-medium">{formatCurrency(material.unit_cost)}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground text-sm">Created at</dt>
          <dd className="mt-1 text-sm font-medium">{formatTimestamp(material.created_at)}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground text-sm">Updated at</dt>
          <dd className="mt-1 text-sm font-medium">{formatTimestamp(material.updated_at)}</dd>
        </div>
      </dl>
      <MaterialPriceEditSheet number={number} name={material.name} />
    </section>
  );
}

export function MaterialPriceDetailsRoutePage() {
  const { number } = useParams({ from: "/dashboard/material-prices/$number" });
  return <MaterialPriceDetailsPage number={number} />;
}
