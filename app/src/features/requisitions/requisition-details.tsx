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
import type { Requisition } from "@/types";

const formatDate = (date?: string) => (date ? new Date(date).toLocaleDateString() : "—");

export function RequisitionDetailsPage({ id }: { id: string }) {
  const { data: requisitionList } = useGetRequest<Requisition[]>("requisitions?per_page=100", "requisition-options", {
    queryKey: "requisitions"
  });
  const { data, isLoading, isError } = useGetRequest<Requisition>(`requisitions/${id}`, `requisition-${id}`, {
    id,
    queryKey: "requisition"
  });
  const requisition = data?.data;

  if (isLoading) return <p className="text-muted-foreground text-sm">Loading requisition...</p>;
  if (isError || !requisition) return <p className="text-destructive text-sm">Could not load this requisition.</p>;

  const details: EntityDetailItem[] = [
    { label: "Requisition number", value: requisition.number || "—" },
    { label: "Status", value: requisition.status },
    { label: "Title", value: requisition.title },
    { label: "Project", value: requisition.project?.name || "—" },
    { label: "Department", value: requisition.department || "—" },
    { label: "Approved by", value: requisition.approved_by || "Unassigned" },
    { label: "Requested by", value: requisition.requested_by || "—" },
    { label: "Required date", value: formatDate(requisition.required_date) },
    { label: "Submitted", value: formatDate(requisition.submitted_at) },
    { label: "Approved", value: formatDate(requisition.approved_at) },
    { label: "Created", value: formatDate(requisition.created_at) }
  ];

  const sidebarActions = (
    <>
      <Button asChild size="icon" className="size-8" aria-label="Add requisition">
        <Link to="/dashboard/requisitions/create">
          <Plus className="size-4" aria-hidden="true" />
        </Link>
      </Button>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button type="button" size="icon" variant="outline" className="size-8" aria-label="More requisition options">
            <Ellipsis className="size-4" aria-hidden="true" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem asChild>
            <Link to="/dashboard/requisitions">View all requisitions</Link>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );

  const headerActions = (
    <>
      <Button asChild variant="outline" size="sm" className="h-8 px-3 text-[13px] font-medium shadow-none">
        <Link to="/dashboard/requisitions/edit/$id" params={{ id }}>
          <Pencil className="mr-1.5 size-3.5" aria-hidden="true" />
          Edit
        </Link>
      </Button>
      <span className="bg-border mx-1 hidden h-5 w-px sm:block" aria-hidden="true" />
      <Button
        asChild
        variant="ghost"
        size="icon"
        className="text-muted-foreground size-8"
        aria-label="Close requisition">
        <Link to="/dashboard/requisitions">
          <X className="size-4" aria-hidden="true" />
        </Link>
      </Button>
    </>
  );

  return (
    <EntityDetailsPageLayout
      sidebar={
        <EntityDetailsSidebar
          title="All Requisitions"
          items={requisitionList?.data ?? []}
          getItemKey={(item) => item.id}
          renderItem={(item) => (
            <Link
              to="/dashboard/requisitions/$id"
              params={{ id: item.id }}
              aria-current={item.id === id ? "page" : undefined}
              className={`border-border/70 hover:bg-muted/60 block border-b px-3 py-2.5 last:border-b-0 ${
                item.id === id ? "bg-muted/70" : ""
              }`}>
              <span className="block truncate text-sm font-medium">
                {item.title || item.number || "Untitled requisition"}
              </span>
              <span className="text-muted-foreground mt-1 block text-xs">
                {item.number || item.status || "No requisition number"}
              </span>
            </Link>
          )}
          actions={sidebarActions}
          emptyMessage="No requisitions found."
        />
      }
      header={
        <EntityDetailsHeader
          title={requisition.title || requisition.number}
          identifier={requisition.number || requisition.id}
          actions={headerActions}
        />
      }>
      <EntityDetailsGrid items={details} />
      {requisition.description && (
        <EntityDetailsSection title="Description" className="space-y-2 border-t pt-5">
          <p className="text-muted-foreground text-sm whitespace-pre-wrap">{requisition.description}</p>
        </EntityDetailsSection>
      )}
      {requisition.notes && (
        <EntityDetailsSection title="Notes" className="space-y-2 border-t pt-5">
          <p className="text-muted-foreground text-sm whitespace-pre-wrap">{requisition.notes}</p>
        </EntityDetailsSection>
      )}
    </EntityDetailsPageLayout>
  );
}

export function RequisitionDetailsRoutePage() {
  const { id } = useParams({ from: "/dashboard/requisitions/$id" });
  return <RequisitionDetailsPage id={id} />;
}
