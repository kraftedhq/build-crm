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
import { formatTimestamp, notifyError, notifySuccess } from "@/lib/utils";
import { deleteApi } from "@/services/api-service";
import { type Quotation, quotationStatuses } from "@/types";

const PAGE_SIZE = 20;

function customerName(quotation: Quotation) {
  const customer = quotation.customer_details;
  const name = [quotation.first_name, quotation.other_name].filter(Boolean).join(" ").trim();
  const relationName = customer ? [customer.first_name, customer.other_name].filter(Boolean).join(" ").trim() : "";
  return name || relationName || quotation.customer || "—";
}

export function Quotations() {
  const confirmDialog = useConfirmDialog();
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("ALL");
  const statusQuery = status === "ALL" ? "" : `&status=${encodeURIComponent(status)}`;
  const url = `quotations?page=${page}&per_page=${PAGE_SIZE}${statusQuery}`;
  const { data, isError, isLoading } = useGetRequest<Quotation[]>(url, "quotations", {
    page,
    status,
    queryKey: "quotations"
  });
  const queryClient = useQueryClient();
  const deleteQuotation = useMutation({
    mutationFn: (id: string) => deleteApi(`quotations/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["quotations"] })
  });
  const quotations = data?.data ?? [];

  function exportRows(rows: Quotation[], filename: string) {
    const escape = (value: unknown) => `"${String(value ?? "").replaceAll('"', '""')}"`;
    const csv = [
      ["Quotation no.", "Customer", "Status", "Created"],
      ...rows.map((item) => [
        item.generated_quotation_number ?? item.number ?? "",
        customerName(item),
        item.status,
        item.created_at?.slice(0, 10) ?? ""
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

  async function deleteRows(rows: Quotation[], clearSelection: () => void) {
    if (
      !(await confirmDialog({
        title: "Delete quotations",
        description: `Delete ${rows.length} selected quotation${rows.length === 1 ? "" : "s"}? This action cannot be undone.`
      }))
    )
      return;
    try {
      await Promise.all(rows.map((item) => deleteQuotation.mutateAsync(item.id)));
      await queryClient.invalidateQueries({ queryKey: ["quotations"] });
      notifySuccess(`${rows.length} quotation${rows.length === 1 ? "" : "s"} deleted`);
      clearSelection();
    } catch {
      notifyError("Selected quotations could not be deleted");
    }
  }

  return (
    <FeatureLayout
      icon="quotations"
      title={
        <StatusFilter
          value={status}
          options={quotationStatuses.map((item) => ({ value: item.value, label: item.label }))}
          ariaLabel="Filter quotations by status"
          onValueChange={(value) => {
            setStatus(value);
            setPage(1);
          }}
        />
      }
      description="Customer quotations and lifecycle status"
      action={
        <EntityPageActions
          onCreate={() => void navigate({ to: "/dashboard/quotations/create" })}
          onRefresh={() => {
            void queryClient.invalidateQueries({ queryKey: ["quotations"] });
            notifySuccess("Quotation list refreshed");
          }}
          onExportAll={() => exportRows(quotations, "quotations.csv")}
        />
      }>
      <div className="bg-background overflow-hidden">
        <DataTable
          data={quotations}
          isLoading={isLoading}
          isError={isError}
          loadingMessage="Loading quotations..."
          errorMessage="Could not load quotations."
          emptyMessage="No quotations found."
          columns={[
            {
              header: "No.",
              accessor: "number",
              cell: (quotation) => quotation.number || "—"
            },
            { header: "Title", accessor: "title", cell: (quotation) => quotation.title || "—" },
            { header: "Customer", accessor: "customer", cell: (quotation) => customerName(quotation) },
            {
              header: "Issue date",
              accessor: "issue_date",
              cell: (quotation) => quotation.issue_date?.slice(0, 10) || "—"
            },
            {
              header: "Valid until",
              accessor: "valid_until",
              cell: (quotation) => quotation.valid_until?.slice(0, 10) || "—"
            },
            {
              header: "Status",
              accessor: "status",
              cell: (quotation) => (
                <span className={quotation.status === "CONVERTED" ? "text-success" : "text-muted-foreground"}>
                  {quotation.status}
                </span>
              )
            },
            {
              header: "Total",
              accessor: "grand_total",
              cell: (quotation) =>
                new Intl.NumberFormat(undefined, {
                  style: "currency",
                  currency: quotation.currency_code || "USD"
                }).format(quotation.grand_total ?? 0)
            },
            {
              header: "Created",
              accessor: "created_at",
              cell: (quotation) => formatTimestamp(quotation.created_at) || "—"
            }
          ]}
          selectable
          onRowClick={(quotation) => void navigate({ to: "/dashboard/quotations/$id", params: { id: quotation.id } })}
          selectionActions={(selectedRows, clearSelection) => (
            <EntitySelectionActions
              selectedRows={selectedRows}
              clearSelection={clearSelection}
              onExport={(rows) => exportRows(rows, "selected-quotations.csv")}
              onDelete={(rows) => void deleteRows(rows, clearSelection)}
            />
          )}
        />
      </div>

      <DataPagination
        page={page}
        pageSize={PAGE_SIZE}
        totalCount={data?.total ?? quotations.length}
        itemLabel="quotations"
        onPageChange={setPage}
      />
    </FeatureLayout>
  );
}
