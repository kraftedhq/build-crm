import { Link, useParams } from "@tanstack/react-router";
import { Pencil } from "lucide-react";
import { FeatureLayout } from "@/components/layouts/feature-layout";
import { Button } from "@/components/ui/button";
import useGetRequest from "@/hooks/use-get-request";
import type { Requisition } from "@/types";

const formatDate = (date?: string) => (date ? new Date(date).toLocaleDateString() : "—");

export function RequisitionDetailsPage({ id }: { id: string }) {
  const { data, isLoading, isError } = useGetRequest<Requisition>(`requisitions/${id}`, `requisition-${id}`, {
    id,
    queryKey: "requisition"
  });
  const requisition = data?.data;

  if (isLoading) return <p className="text-muted-foreground text-sm">Loading requisition...</p>;
  if (isError || !requisition) return <p className="text-destructive text-sm">Could not load this requisition.</p>;

  const details = [
    ["Requisition number", requisition.number || "—"],
    ["Status", requisition.status],
    ["Title", requisition.title],
    ["Project", requisition.project?.name || "—"],
    ["Department", requisition.department || "—"],
    ["Approved by", requisition.approved_by || "Unassigned"],
    ["Requested by", requisition.requested_by || "—"],
    ["Required date", formatDate(requisition.required_date)],
    ["Submitted", formatDate(requisition.submitted_at)],
    ["Approved", formatDate(requisition.approved_at)],
    ["Created", formatDate(requisition.created_at)]
  ];

  return (
    <FeatureLayout
      icon="requisitions"
      title={requisition.number || requisition.title}
      description="Requisition details"
      action={
        <Button asChild variant="outline">
          <Link to="/dashboard/requisitions/edit/$id" params={{ id }}>
            <Pencil aria-hidden="true" />
            Edit requisition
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
      {requisition.description && (
        <section className="space-y-2 border-t py-5">
          <h2 className="text-base font-semibold">Description</h2>
          <p className="text-muted-foreground text-sm whitespace-pre-wrap">{requisition.description}</p>
        </section>
      )}
      {requisition.notes && (
        <section className="space-y-2 border-t py-5">
          <h2 className="text-base font-semibold">Notes</h2>
          <p className="text-muted-foreground text-sm whitespace-pre-wrap">{requisition.notes}</p>
        </section>
      )}
    </FeatureLayout>
  );
}

export function RequisitionDetailsRoutePage() {
  const { id } = useParams({ from: "/dashboard/requisitions/$id" });
  return <RequisitionDetailsPage id={id} />;
}
