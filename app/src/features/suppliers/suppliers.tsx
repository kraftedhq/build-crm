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
import type { Supplier } from "@/types";

const PAGE_SIZE = 20;

const supplierStatusOptions = [
  { value: "ALL", label: "All Suppliers" },
  { value: "ACTIVE", label: "Active" },
  { value: "INACTIVE", label: "Inactive" }
];

export function Suppliers() {
  const confirmDialog = useConfirmDialog();
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const statusQuery = status ? `&status=${encodeURIComponent(status)}` : "";
  const url = `suppliers?page=${page}&per_page=${PAGE_SIZE}${statusQuery}`;
  const { data, isError, isLoading } = useGetRequest<Supplier[]>(url, "suppliers", {
    page,
    status,
    queryKey: "suppliers"
  });
  const queryClient = useQueryClient();
  const deleteSupplier = useMutation({
    mutationFn: (number: string) => deleteApi(`suppliers/${number}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["suppliers"] })
  });
  const suppliers = data?.data ?? [];

  function exportRows(rows: Supplier[], filename: string) {
    const escape = (value: unknown) => `"${String(value ?? "").replaceAll('"', '""')}"`;
    const csv = [
      ["Supplier no.", "Name", "Contact", "Email", "Phone", "City", "Status"],
      ...rows.map((item) => [
        item.number,
        item.name,
        item.contact_name,
        item.email_address,
        item.phone_number,
        item.city,
        item.status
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

  async function deleteRows(rows: Supplier[], clearSelection: () => void) {
    if (
      !(await confirmDialog({
        title: "Delete suppliers",
        description: `Delete ${rows.length} selected supplier${rows.length === 1 ? "" : "s"}? This action cannot be undone.`
      }))
    )
      return;
    try {
      await Promise.all(rows.map((item) => deleteSupplier.mutateAsync(item.id)));
      await queryClient.invalidateQueries({ queryKey: ["suppliers"] });
      notifySuccess(`${rows.length} supplier${rows.length === 1 ? "" : "s"} deleted`);
      clearSelection();
    } catch {
      notifyError("Selected suppliers could not be deleted");
    }
  }

  return (
    <FeatureLayout
      title={
        <StatusFilter
          value={status || "ALL"}
          options={supplierStatusOptions}
          ariaLabel="Filter suppliers by status"
          onValueChange={(value) => {
            setPage(1);
            setStatus(value === "ALL" ? "" : value);
          }}
        />
      }
      description="Supplier records, contacts and addresses"
      action={
        <EntityPageActions
          onCreate={() => void navigate({ to: "/dashboard/suppliers/create" })}
          onRefresh={() => {
            void queryClient.invalidateQueries({ queryKey: ["suppliers"] });
            notifySuccess("Supplier list refreshed");
          }}
          onExportAll={() => exportRows(suppliers, "suppliers.csv")}
        />
      }
      icon="suppliers">
      <div className="bg-background overflow-hidden">
        <DataTable
          data={suppliers}
          selectable
          onRowClick={(supplier) => void navigate({ to: "/dashboard/suppliers/$id", params: { id: supplier.id } })}
          selectionActions={(selectedRows, clearSelection) => (
            <EntitySelectionActions
              selectedRows={selectedRows}
              clearSelection={clearSelection}
              onExport={(rows) => exportRows(rows, "selected-suppliers.csv")}
              onDelete={(rows) => void deleteRows(rows, clearSelection)}
            />
          )}
          isLoading={isLoading}
          isError={isError}
          loadingMessage="Loading suppliers..."
          errorMessage="Could not load suppliers."
          emptyMessage="No suppliers found."
          columns={[
            { header: "Supplier no.", accessor: "number", cell: (supplier) => supplier.number || "—" },
            { header: "Name", accessor: "name", cell: (supplier) => supplier.name },
            { header: "Contact", accessor: "contact_name", cell: (supplier) => supplier.contact_name || "—" },
            { header: "Email", accessor: "email_address", cell: (supplier) => supplier.email_address || "—" },
            { header: "Phone", accessor: "phone_number", cell: (supplier) => supplier.phone_number || "—" },
            { header: "City", accessor: "city", cell: (supplier) => supplier.city || "—" },
            {
              header: "Status",
              accessor: "status",
              cell: (supplier) => (
                <span className={supplier.status === "ACTIVE" ? "text-emerald-700" : "text-muted-foreground"}>
                  {supplier.status}
                </span>
              )
            }
          ]}
        />
      </div>

      <DataPagination
        page={page}
        pageSize={PAGE_SIZE}
        totalCount={data?.total ?? suppliers.length}
        itemLabel="suppliers"
        onPageChange={setPage}
      />
    </FeatureLayout>
  );
}
