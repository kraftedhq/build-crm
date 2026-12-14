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
import type { Requisition } from "@/types";

const PAGE_SIZE = 20;

const requisitionStatusOptions = [
  { value: "ALL", label: "All Requisitions" },
  { value: "DRAFT", label: "Draft" },
  { value: "PENDING", label: "Pending" },
  { value: "APPROVED", label: "Approved" },
  { value: "REJECTED", label: "Rejected" },
  { value: "CANCELLED", label: "Cancelled" },
  { value: "COMPLETED", label: "Completed" }
];

export function RequisitionsPage() {
  const confirmDialog = useConfirmDialog();
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("ALL");
  const statusQuery = status === "ALL" ? "" : `&status=${encodeURIComponent(status)}`;
  const url = `requisitions?page=${page}&per_page=${PAGE_SIZE}${statusQuery}`;
  const { data, isLoading, isError } = useGetRequest<Requisition[]>(url, "requisitions", {
    page,
    status,
    queryKey: "requisitions"
  });
  const queryClient = useQueryClient();
  const remove = useMutation({
    mutationFn: (id: string) => deleteApi(`requisitions/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["requisitions"] })
  });
  const requisitions = data?.data ?? [];

  function exportRows(rows: Requisition[], filename: string) {
    const escape = (value: unknown) => `"${String(value ?? "").replaceAll('"', '""')}"`;
    const csv = [
      ["No.", "Title", "Department", "Status", "Required", "Project"],
      ...rows.map((item) => [
        item.number ?? "",
        item.title ?? "",
        item.department ?? "",
        item.status ?? "",
        item.required_date?.slice(0, 10) ?? "",
        item.project?.name ?? ""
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

  async function deleteRows(rows: Requisition[], clearSelection: () => void) {
    if (
      !(await confirmDialog({
        title: "Delete requisitions",
        description: `Delete ${rows.length} selected requisition${rows.length === 1 ? "" : "s"}? This action cannot be undone.`
      }))
    )
      return;
    try {
      await Promise.all(rows.map((item) => remove.mutateAsync(item.id)));
      await queryClient.invalidateQueries({ queryKey: ["requisitions"] });
      notifySuccess(`${rows.length} requisition${rows.length === 1 ? "" : "s"} deleted`);
      clearSelection();
    } catch {
      notifyError("Selected requisitions could not be deleted");
    }
  }

  return (
    <FeatureLayout
      icon="requisitions"
      title={
        <StatusFilter
          value={status}
          options={requisitionStatusOptions}
          ariaLabel="Filter requisitions by status"
          onValueChange={(value) => {
            setStatus(value);
            setPage(1);
          }}
        />
      }
      description="Request materials, services and approvals"
      action={
        <EntityPageActions
          onCreate={() => void navigate({ to: "/dashboard/requisitions/create" })}
          onRefresh={() => {
            void queryClient.invalidateQueries({ queryKey: ["requisitions"] });
            notifySuccess("Requisition list refreshed");
          }}
          onExportAll={() => exportRows(requisitions, "requisitions.csv")}
        />
      }>
      <DataTable
        data={requisitions}
        isLoading={isLoading}
        isError={isError}
        loadingMessage="Loading requisitions..."
        errorMessage="Could not load requisitions."
        emptyMessage="No requisitions found."
        columns={[
          { header: "No.", accessor: "number", cell: (item) => item.number || "—" },
          { header: "Title", accessor: "title", cell: (item) => item.title || "—" },
          { header: "Department", accessor: "department", cell: (item) => item.department || "—" },
          { header: "Status", accessor: "status", cell: (item) => item.status || "—" },
          { header: "Required", accessor: "required_date", cell: (item) => item.required_date?.slice(0, 10) || "—" }
        ]}
        selectable
        onRowClick={(item) => void navigate({ to: "/dashboard/requisitions/$id", params: { id: item.id } })}
        selectionActions={(selectedRows, clearSelection) => (
          <EntitySelectionActions
            selectedRows={selectedRows}
            clearSelection={clearSelection}
            onExport={(rows) => exportRows(rows, "selected-requisitions.csv")}
            onDelete={(rows) => void deleteRows(rows, clearSelection)}
          />
        )}
      />
      <DataPagination
        page={page}
        pageSize={PAGE_SIZE}
        totalCount={data?.total ?? requisitions.length}
        itemLabel="requisitions"
        onPageChange={setPage}
      />
    </FeatureLayout>
  );
}
