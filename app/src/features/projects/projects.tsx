import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { useConfirmDialog } from "@/components/confirm-dialog";
import { DataPagination } from "@/components/data-pagination";
import { EntityPageActions, EntitySelectionActions } from "@/components/entity-list-actions";
import { FeatureLayout } from "@/components/layouts/feature-layout";
import { StatusFilter } from "@/components/status-filter";
import { DataTable } from "@/components/ui/data-table";
import useGetRequest from "@/hooks/use-get-request";
import { notifyError, notifySuccess } from "@/lib/utils";
import { deleteApi } from "@/services/api-service";
import type { Project } from "@/types";

const PAGE_SIZE = 20;

const projectStatusOptions = [
  { value: "ALL", label: "All Projects" },
  { value: "PLANNED", label: "Planned" },
  { value: "IN_PROGRESS", label: "In Progress" },
  { value: "ON_HOLD", label: "On Hold" },
  { value: "COMPLETED", label: "Completed" },
  { value: "CANCELLED", label: "Cancelled" }
];

export function ProjectsPage() {
  const confirmDialog = useConfirmDialog();
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("ALL");
  const statusQuery = status === "ALL" ? "" : `&status=${encodeURIComponent(status)}`;
  const url = `projects?page=${page}&per_page=${PAGE_SIZE}${statusQuery}`;
  const { data, isLoading, isError } = useGetRequest<Project[]>(url, "projects", {
    page,
    status,
    queryKey: "projects"
  });
  const queryClient = useQueryClient();
  const deleteProject = useMutation({
    mutationFn: (id: string) => deleteApi(`projects/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["projects"] })
  });
  const projects = data?.data ?? [];

  function exportRows(rows: Project[], filename: string) {
    const escape = (value: unknown) => `"${String(value ?? "").replaceAll('"', '""')}"`;
    const csv = [
      ["Number", "Project", "Status", "Start", "End", "Customer", "Budget"],
      ...rows.map((item) => [
        item.number,
        item.name,
        item.status,
        item.start_date?.slice(0, 10) ?? "",
        item.end_date?.slice(0, 10) ?? "",
        item.customer_details ? `${item.customer_details.first_name} ${item.customer_details.other_name}`.trim() : "",
        item.budget
      ])
    ]
      .map((row) => row.map(escape).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  }

  async function deleteRows(rows: Project[], clearSelection: () => void) {
    if (
      !(await confirmDialog({
        title: "Delete projects",
        description: `Delete ${rows.length} selected project${rows.length === 1 ? "" : "s"}? This action cannot be undone.`
      }))
    )
      return;
    try {
      await Promise.all(rows.map((item) => deleteProject.mutateAsync(item.id)));
      await queryClient.invalidateQueries({ queryKey: ["projects"] });
      notifySuccess(`${rows.length} project${rows.length === 1 ? "" : "s"} deleted`);
      clearSelection();
    } catch {
      notifyError("Selected projects could not be deleted");
    }
  }

  return (
    <FeatureLayout
      icon="projects"
      title={
        <StatusFilter
          value={status}
          options={projectStatusOptions}
          ariaLabel="Filter projects by status"
          onValueChange={(value) => {
            setStatus(value);
            setPage(1);
          }}
        />
      }
      description="Construction project records and schedules"
      action={
        <EntityPageActions
          onCreate={() => void navigate({ to: "/dashboard/projects/create" })}
          onRefresh={() => {
            void queryClient.invalidateQueries({ queryKey: ["projects"] });
            notifySuccess("Project list refreshed");
          }}
          onExportAll={() => exportRows(projects, "projects.csv")}
        />
      }>
      <div className="bg-background overflow-hidden">
        <DataTable
          data={projects}
          selectable
          onRowClick={(project) => void navigate({ to: "/dashboard/projects/$id", params: { id: project.id } })}
          selectionActions={(selectedRows, clearSelection) => (
            <EntitySelectionActions
              selectedRows={selectedRows}
              clearSelection={clearSelection}
              onExport={(rows) => exportRows(rows, "selected-projects.csv")}
              onDelete={(rows) => void deleteRows(rows, clearSelection)}
            />
          )}
          isLoading={isLoading}
          isError={isError}
          loadingMessage="Loading projects..."
          errorMessage="Could not load projects."
          emptyMessage="No projects yet. Create a project to start tracking its schedule and budget."
          columns={[
            { header: "Number", accessor: "number", cell: (project) => project.number || "—" },
            {
              header: "Project",
              accessor: "name",
              cell: (project) => <span className="text-primary font-medium">{project.name || "—"}</span>
            },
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
            }
          ]}
        />
      </div>
      <DataPagination
        page={page}
        pageSize={PAGE_SIZE}
        totalCount={data?.total ?? projects.length}
        itemLabel="projects"
        onPageChange={setPage}
      />
    </FeatureLayout>
  );
}
