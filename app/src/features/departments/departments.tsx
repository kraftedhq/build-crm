import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useConfirmDialog } from "@/components/confirm-dialog";
import { DataPagination } from "@/components/data-pagination";
import { EntityPageActions, EntitySelectionActions } from "@/components/entity-list-actions";
import { FeatureLayout } from "@/components/layouts/feature-layout";
import { StatusFilter } from "@/components/status-filter";
import { DataTable } from "@/components/ui/data-table";
import { DepartmentCreateDialog } from "@/features/departments/departments-form";
import useGetRequest from "@/hooks/use-get-request";
import { formatTimestamp, notifyError, notifySuccess } from "@/lib/utils";
import { deleteApi } from "@/services/api-service";
import type { Department, DepartmentStatus } from "@/types";

const PAGE_SIZE = 20;

export function DepartmentsPage() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<"ALL" | DepartmentStatus>("ALL");
  const statusQuery = status === "ALL" ? "" : `&status=${encodeURIComponent(status)}`;
  const url = `departments?page=${page}&per_page=${PAGE_SIZE}${statusQuery}`;
  const { data, isLoading, isError } = useGetRequest<Department[]>(url, "departments", {
    page,
    status,
    queryKey: "departments"
  });
  const queryClient = useQueryClient();
  const confirmDialog = useConfirmDialog();
  const deleteDepartment = useMutation({
    mutationFn: (id: string) => deleteApi(`departments/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["departments"] })
  });
  const departments = data?.data ?? [];
  const totalCount = data?.total ?? departments.length;

  function exportRows(rows: Department[], filename: string) {
    const escape = (value: unknown) => `"${String(value ?? "").replaceAll('"', '""')}"`;
    const csv = [
      ["Number", "Department", "Status", "Department head", "Personnel"],
      ...rows.map((item) => [
        item.number,
        item.name,
        item.status,
        item.head?.name ?? "Unassigned",
        item.personnel_count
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

  async function deleteRows(rows: Department[], clearSelection: () => void) {
    if (
      !(await confirmDialog({
        title: "Delete departments",
        description: `Delete ${rows.length} selected department${rows.length === 1 ? "" : "s"}? This action cannot be undone.`
      }))
    )
      return;
    try {
      await Promise.all(rows.map((item) => deleteDepartment.mutateAsync(item.id)));
      await queryClient.invalidateQueries({ queryKey: ["departments"] });
      notifySuccess(`${rows.length} department${rows.length === 1 ? "" : "s"} deleted`);
      clearSelection();
    } catch {
      notifyError("Selected departments could not be deleted");
    }
  }

  return (
    <FeatureLayout
      icon="departments"
      title={
        <StatusFilter
          value={status}
          options={[
            { value: "ALL", label: "All departments" },
            { value: "active", label: "Active" },
            { value: "inactive", label: "Inactive" }
          ]}
          ariaLabel="Filter departments by status"
          onValueChange={(value) => {
            setStatus(value as "ALL" | DepartmentStatus);
            setPage(1);
          }}
        />
      }
      description="Organize personnel into departments and assign department heads."
      action={
        <EntityPageActions
          createAction={<DepartmentCreateDialog />}
          onExportAll={() => exportRows(departments, "departments.csv")}
          onRefresh={() => {
            void queryClient.invalidateQueries({ queryKey: ["departments"] });
            notifySuccess("Department list refreshed");
          }}
        />
      }>
      <div className="bg-background overflow-hidden">
        <DataTable
          data={departments}
          isLoading={isLoading}
          isError={isError}
          loadingMessage="Loading departments..."
          errorMessage="Could not load departments."
          emptyMessage="No departments yet. Add a department to organize personnel."
          columns={[
            { header: "No", accessor: "number", cell: (department) => department.number || "—" },
            { header: "Department", accessor: "name", cell: (department) => department.name },
            {
              header: "Status",
              accessor: "status",
              cell: (department) => (department.status === "active" ? "Active" : "Inactive")
            },
            {
              header: "Department head",
              accessor: "head",
              cell: (department) => department.head?.name || "Unassigned"
            },
            {
              header: "Personnel",
              accessor: "personnel_count",
              cell: (department) => department.personnel_count
            },
            {
              header: "Created At",
              accessor: "created_at",
              cell: (department) => formatTimestamp(department.created_at)
            }
          ]}
          selectable
          selectionActions={(selectedRows, clearSelection) => (
            <EntitySelectionActions
              selectedRows={selectedRows}
              clearSelection={clearSelection}
              onExport={(rows) => exportRows(rows, "selected-departments.csv")}
              onDelete={(rows) => void deleteRows(rows, clearSelection)}
            />
          )}
        />
      </div>
      <DataPagination
        page={page}
        pageSize={PAGE_SIZE}
        totalCount={totalCount}
        itemLabel="departments"
        onPageChange={setPage}
      />
    </FeatureLayout>
  );
}
