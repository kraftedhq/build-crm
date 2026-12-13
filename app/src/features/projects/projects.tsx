import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { Eye, Pencil, Plus, Trash2 } from "lucide-react";
import { useConfirmDialog } from "@/components/confirm-dialog";
import { FeatureLayout } from "@/components/layouts/feature-layout";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import useGetRequest from "@/hooks/use-get-request";
import { notifyError, notifySuccess } from "@/lib/utils";
import { deleteApi } from "@/services/api-service";
import type { Project } from "@/types";

export function ProjectsPage() {
  const confirmDialog = useConfirmDialog();
  const { data, isLoading, isError } = useGetRequest<Project[]>("projects", "projects", { queryKey: "projects" });
  const queryClient = useQueryClient();
  const deleteProject = useMutation({
    mutationFn: (id: string) => deleteApi(`projects/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["projects"] })
  });
  const projects = data?.data ?? [];

  async function removeProject(project: Project) {
    if (!(await confirmDialog({ title: "Delete project", description: `Delete project "${project.name}"?` }))) return;
    try {
      await deleteProject.mutateAsync(project.id);
      notifySuccess("Project deleted");
    } catch {
      notifyError("Project could not be deleted");
    }
  }

  return (
    <FeatureLayout
      icon="projects"
      title="Projects"
      description="Construction project records and schedules"
      action={
        <Button asChild>
          <Link to="/dashboard/projects/create">
            <Plus aria-hidden="true" />
            Add project
          </Link>
        </Button>
      }>
      <div className="bg-background overflow-hidden">
        <DataTable
          data={projects}
          isLoading={isLoading}
          isError={isError}
          loadingMessage="Loading projects..."
          errorMessage="Could not load projects."
          emptyMessage="No projects yet. Create a project to start tracking its schedule and budget."
          columns={[
            { header: "Number", accessor: "number", cell: (project) => project.number || "—" },
            { header: "Project", accessor: "name", cell: (project) => project.name },
            {
              header: "Status",
              accessor: "status",
              cell: (project) => project.status.replaceAll("_", " ").toUpperCase()
            },
            { header: "Start", accessor: "start_date", cell: (project) => project.start_date?.slice(0, 10) || "—" },
            { header: "End", accessor: "end_date", cell: (project) => project.end_date?.slice(0, 10) || "—" },
            {
              header: "Customer",
              accessor: "customer_details",
              cell: (project) => {
                const customer = project.customer_details;
                return customer ? `${customer.first_name} ${customer.other_name}`.trim() : "—";
              }
            },
            {
              header: "Budget",
              accessor: "budget",
              cell: (project) =>
                new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" }).format(project.budget || 0)
            },
            {
              header: <span className="block text-right">Actions</span>,
              className: "text-right",
              cell: (project) => (
                <div className="flex justify-end gap-1">
                  <Button asChild size="icon-sm" variant="ghost" aria-label={`View ${project.name}`}>
                    <Link to="/dashboard/projects/$id" params={{ id: project.id }}>
                      <Eye aria-hidden="true" />
                    </Link>
                  </Button>
                  <Button asChild size="icon-sm" variant="ghost" aria-label={`Edit ${project.name}`}>
                    <Link to="/dashboard/projects/edit/$id" params={{ id: project.id }}>
                      <Pencil aria-hidden="true" />
                    </Link>
                  </Button>
                  <Button
                    size="icon-sm"
                    variant="ghost"
                    aria-label={`Delete ${project.name}`}
                    disabled={deleteProject.isPending}
                    onClick={() => removeProject(project)}>
                    <Trash2 aria-hidden="true" />
                  </Button>
                </div>
              )
            }
          ]}
        />
      </div>
      <p className="text-muted-foreground text-sm">{data?.total ?? projects.length} projects</p>
    </FeatureLayout>
  );
}
