import { Link, useParams } from "@tanstack/react-router";
import { Pencil } from "lucide-react";
import { FeatureLayout } from "@/components/layouts/feature-layout";
import { Button } from "@/components/ui/button";
import useGetRequest from "@/hooks/use-get-request";
import { formatCurrency } from "@/lib/utils";
import type { Project } from "@/types";

const formatDate = (date?: string | null) => (date ? new Date(date).toLocaleDateString() : "—");

export function ProjectDetailsPage({ id }: { id: string }) {
  const { data, isLoading, isError } = useGetRequest<Project>(`projects/${id}`, `project-${id}`, {
    id,
    queryKey: "project"
  });
  const project = data?.data;

  if (isLoading) return <p className="text-muted-foreground text-sm">Loading project...</p>;
  if (isError || !project) return <p className="text-destructive text-sm">Could not load this project.</p>;

  const details = [
    ["Status", project.status.replaceAll("_", " ").toUpperCase()],
    [
      "Customer",
      project.customer_details
        ? [project.customer_details.name, project.customer_details.first_name, project.customer_details.other_name]
            .filter((value, index, values) => value && values.indexOf(value) === index)
            .join(" ") || "—"
        : "—"
    ],
    ["Site address", project.address || "—"],
    ["Start date", formatDate(project.start_date)],
    ["End date", formatDate(project.end_date)],
    ["Budget", formatCurrency(project.budget || 0)],
    ["Created", formatDate(project.created_at)],
    ["Project number", project.number || "—"]
  ];

  return (
    <FeatureLayout
      icon="projects"
      title={project.name}
      description="Project details"
      action={
        <Button asChild variant="outline">
          <Link to="/dashboard/projects/edit/$id" params={{ id }}>
            <Pencil aria-hidden="true" />
            Edit project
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
      {project.description && (
        <section className="space-y-2 border-t py-5">
          <h2 className="text-base font-semibold">Description</h2>
          <p className="text-muted-foreground text-sm whitespace-pre-wrap">{project.description}</p>
        </section>
      )}
    </FeatureLayout>
  );
}

export function ProjectDetailsRoutePage() {
  const { id } = useParams({ from: "/dashboard/projects/$id" });
  return <ProjectDetailsPage id={id} />;
}
