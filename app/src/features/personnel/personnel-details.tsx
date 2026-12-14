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
import { PERSONNEL_GENDER_OPTIONS, PERSONNEL_STATUS_OPTIONS, type Personnel } from "@/types";

export function PersonnelDetailsPage({ id }: { id: string }) {
  const { data: personnelList } = useGetRequest<Personnel[]>("personnel?per_page=100", "personnel-options", {
    queryKey: "personnel"
  });
  const { data, isLoading, isError } = useGetRequest<Personnel>(`personnel/${id}`, `personnel-${id}`, {
    id,
    queryKey: "personnel"
  });
  const person = data?.data;

  if (isLoading) return <p className="text-muted-foreground text-sm">Loading personnel...</p>;
  if (isError || !person) return <p className="text-destructive text-sm">Could not load this personnel record.</p>;

  const details: EntityDetailItem[] = [
    { label: "Personnel number", value: person.number || "—" },
    { label: "Name", value: person.name || "—" },
    { label: "Email address", value: person.email || "—" },
    { label: "Telephone number", value: person.phone || "—" },
    { label: "Job title", value: person.job_title || "—" },
    { label: "Department", value: person.department || "—" },
    { label: "Address", value: person.address || "—" },
    {
      label: "Gender",
      value: PERSONNEL_GENDER_OPTIONS.find((option) => option.value === person.gender)?.label ?? (person.gender || "—")
    },
    {
      label: "Status",
      value: PERSONNEL_STATUS_OPTIONS.find((option) => option.value === person.status)?.label ?? person.status
    }
  ];

  const sidebarActions = (
    <>
      <Button asChild size="icon" className="size-8" aria-label="Add personnel">
        <Link to="/dashboard/personnel/create-new">
          <Plus className="size-4" aria-hidden="true" />
        </Link>
      </Button>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button type="button" size="icon" variant="outline" className="size-8" aria-label="More personnel options">
            <Ellipsis className="size-4" aria-hidden="true" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem asChild>
            <Link to="/dashboard/personnel">View all personnel</Link>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );

  const headerActions = (
    <>
      <Button asChild variant="outline" size="sm" className="h-8 px-3 text-[13px] font-medium shadow-none">
        <Link to="/dashboard/personnel/edit/$id" params={{ id }}>
          <Pencil className="mr-1.5 size-3.5" aria-hidden="true" />
          Edit
        </Link>
      </Button>
      <span className="bg-border mx-1 hidden h-5 w-px sm:block" aria-hidden="true" />
      <Button asChild variant="ghost" size="icon" className="text-muted-foreground size-8" aria-label="Close personnel">
        <Link to="/dashboard/personnel">
          <X className="size-4" aria-hidden="true" />
        </Link>
      </Button>
    </>
  );

  return (
    <EntityDetailsPageLayout
      sidebar={
        <EntityDetailsSidebar
          title="All Personnel"
          items={personnelList?.data ?? []}
          getItemKey={(item) => item.id}
          renderItem={(item) => (
            <Link
              to="/dashboard/personnel/$id"
              params={{ id: item.id }}
              aria-current={item.id === id ? "page" : undefined}
              className={`border-border/70 hover:bg-muted/60 block border-b px-3 py-2.5 last:border-b-0 ${
                item.id === id ? "bg-muted/70" : ""
              }`}>
              <span className="block truncate text-sm font-medium">{item.name}</span>
              <span className="text-muted-foreground mt-1 block text-xs">{item.number || "No personnel number"}</span>
            </Link>
          )}
          actions={sidebarActions}
          emptyMessage="No personnel found."
        />
      }
      header={
        <EntityDetailsHeader title={person.name} identifier={person.number || person.id} actions={headerActions} />
      }>
      <EntityDetailsGrid items={details} />
      {person.notes && (
        <EntityDetailsSection title="Notes" className="space-y-2 border-t pt-5">
          <p className="text-muted-foreground text-sm whitespace-pre-wrap">{person.notes}</p>
        </EntityDetailsSection>
      )}
    </EntityDetailsPageLayout>
  );
}

export function PersonnelDetailsRoutePage() {
  const { id } = useParams({ from: "/dashboard/personnel/$id" });
  return <PersonnelDetailsPage id={id} />;
}
