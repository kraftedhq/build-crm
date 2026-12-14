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
import type { Project } from "@/types";

const formatDate = (date?: string | null) => (date ? new Date(date).toLocaleDateString() : "—");

export function ProjectDetailsPage({ id }: { id: string }) {
  const { data: projectList } = useGetRequest<Project[]>("projects?per_page=100", "project-options", {
    queryKey: "projects"
  });
  const { data, isLoading, isError } = useGetRequest<Project>(`projects/${id}`, `project-${id}`, {
    id,
    queryKey: "project"
  });
  const project = data?.data;

  if (isLoading) return <p className="text-muted-foreground text-sm">Loading project...</p>;
  if (isError || !project) return <p className="text-destructive text-sm">Could not load this project.</p>;

  const details: EntityDetailItem[] = [
    { label: "Status", value: project.status.replaceAll("_", " ").toUpperCase() },
    {
      label: "Customer",
      value: project.customer_details
        ? [project.customer_details.name, project.customer_details.first_name, project.customer_details.other_name]
            .filter((value, index, values) => value && values.indexOf(value) === index)
            .join(" ") || "—"
        : "—"
    },
    { label: "Site address", value: project.address || "—" },
    { label: "Start date", value: formatDate(project.start_date) },
    { label: "End date", value: formatDate(project.end_date) },
    { label: "Budget", value: formatCurrency(project.budget || 0) },
    { label: "Created", value: formatDate(project.created_at) },
    { label: "Project number", value: project.number || "—" }
  ];

  const sidebarActions = (
    <>
      <Button asChild size="icon" className="size-8" aria-label="Add project">
        <Link to="/dashboard/projects/create">
          <Plus className="size-4" aria-hidden="true" />
        </Link>
      </Button>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button type="button" size="icon" variant="outline" className="size-8" aria-label="More project options">
            <Ellipsis className="size-4" aria-hidden="true" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem asChild>
            <Link to="/dashboard/projects">View all projects</Link>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );

  const headerActions = (
    <>
      <Button asChild variant="outline" size="sm" className="h-8 px-3 text-[13px] font-medium shadow-none">
        <Link to="/dashboard/projects/edit/$id" params={{ id }}>
          <Pencil className="mr-1.5 size-3.5" aria-hidden="true" />
          Edit
        </Link>
      </Button>
      <span className="bg-border mx-1 hidden h-5 w-px sm:block" aria-hidden="true" />
      <Button asChild variant="ghost" size="icon" className="text-muted-foreground size-8" aria-label="Close project">
        <Link to="/dashboard/projects">
          <X className="size-4" aria-hidden="true" />
        </Link>
      </Button>
    </>
  );

  return (
    <EntityDetailsPageLayout
      sidebar={
        <EntityDetailsSidebar
          title="All Projects"
          items={projectList?.data ?? []}
          getItemKey={(item) => item.id}
          renderItem={(item) => (
            <Link
              to="/dashboard/projects/$id"
              params={{ id: item.id }}
              aria-current={item.id === id ? "page" : undefined}
              className={`border-border/70 hover:bg-muted/60 block border-b px-3 py-2.5 last:border-b-0 ${
                item.id === id ? "bg-muted/70" : ""
              }`}>
              <span className="block truncate text-sm font-medium">{item.name}</span>
              <span className="text-muted-foreground mt-1 block text-xs">{item.number || "No project number"}</span>
            </Link>
          )}
          actions={sidebarActions}
          emptyMessage="No projects found."
        />
      }
      header={
        <EntityDetailsHeader title={project.name} identifier={project.number || project.id} actions={headerActions} />
      }>
      <EntityDetailsGrid items={details} />
      {project.description && (
        <EntityDetailsSection title="Description" className="space-y-2 border-t pt-5">
          <p className="text-muted-foreground text-sm whitespace-pre-wrap">{project.description}</p>
        </EntityDetailsSection>
      )}
    </EntityDetailsPageLayout>
  );
}

export function ProjectDetailsRoutePage() {
  const { id } = useParams({ from: "/dashboard/projects/$id" });
  return <ProjectDetailsPage id={id} />;
}
