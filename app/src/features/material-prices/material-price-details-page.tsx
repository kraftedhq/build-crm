import { Link, useParams } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import useGetRequest from "@/hooks/use-get-request";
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
        <Button asChild variant="outline">
          <Link to="/dashboard/material-prices/edit/$number" params={{ number }}>
            <span>Edit material</span>
          </Link>
        </Button>
      </header>
      <dl className="grid gap-x-8 gap-y-5 border-t py-5 sm:grid-cols-2 lg:grid-cols-3">
        <div>
          <dt className="text-muted-foreground text-sm">Name</dt>
          <dd className="mt-1 text-sm font-medium">{material.name}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground text-sm">Unit cost</dt>
          <dd className="mt-1 text-sm font-medium">
            {new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" }).format(material.unit_cost)}
          </dd>
        </div>
      </dl>
    </section>
  );
}

export function MaterialPriceDetailsRoutePage() {
  const { number } = useParams({ from: "/dashboard/material-prices/$number" });
  return <MaterialPriceDetailsPage number={number} />;
}
