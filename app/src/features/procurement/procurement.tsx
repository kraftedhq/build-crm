import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Eye, Plus, Trash2 } from "lucide-react";
import { useConfirmDialog } from "@/components/confirm-dialog";
import { DataPagination } from "@/components/data-pagination";
import { EntityPageActions, EntitySelectionActions } from "@/components/entity-list-actions";
import { FeatureLayout } from "@/components/layouts/feature-layout";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { notifyError, notifySuccess } from "@/lib/utils";
import { deleteApi, getApi, toApiError } from "@/services/api-service";
import { type ProcurementConfig, ProcurementForm } from "./procurement-form";

export { ProcurementForm };

const PAGE_SIZE = 20;

export const requisitionsConfig: ProcurementConfig = {
  key: "requisitions",
  singular: "requisition",
  title: "Requisitions",
  description: "Request materials, services and approvals",
  endpoint: "requisitions",
  queryKey: "requisitions",
  statuses: ["DRAFT", "PENDING", "APPROVED", "REJECTED", "CANCELLED", "COMPLETED"],
  fields: [
    { name: "number", label: "Requisition number", required: true },
    { name: "title", label: "Title", required: true },
    { name: "department", label: "Department" },
    { name: "requested_by", label: "Requested by", required: true },
    { name: "approved_by", label: "Approved by" },
    { name: "required_date", label: "Required date", type: "date" },
    { name: "description", label: "Description", textarea: true },
    { name: "notes", label: "Notes", textarea: true }
  ]
};

export const purchasingConfig: ProcurementConfig = {
  key: "purchase_orders",
  singular: "purchase order",
  title: "Purchasing",
  description: "Purchase orders and supplier commitments",
  endpoint: "purchasing",
  queryKey: "purchase_orders",
  statuses: ["DRAFT", "SENT", "ACKNOWLEDGED", "PARTIALLY_RECEIVED", "RECEIVED", "CANCELLED", "CLOSED"],
  fields: [
    { name: "number", label: "Purchase order number", required: true },
    { name: "supplier_id", label: "Supplier ID" },
    { name: "currency_code", label: "Currency", required: true },
    { name: "order_date", label: "Order date", type: "date" },
    { name: "expected_date", label: "Expected date", type: "date" },
    { name: "subtotal", label: "Subtotal", type: "number" },
    { name: "tax_total", label: "Tax total", type: "number" },
    { name: "grand_total", label: "Grand total", type: "number" },
    { name: "payment_terms", label: "Payment terms", textarea: true },
    { name: "delivery_address", label: "Delivery address", textarea: true },
    { name: "notes", label: "Notes", textarea: true },
    { name: "created_by", label: "Created by", required: true }
  ]
};

export const biddingConfig: ProcurementConfig = {
  key: "bids",
  singular: "bid",
  title: "Bidding",
  description: "Bid packages, submissions and awards",
  endpoint: "bidding",
  queryKey: "bids",
  statuses: ["DRAFT", "OPEN", "CLOSED", "EVALUATION", "AWARDED", "CANCELLED"],
  fields: [
    { name: "number", label: "Bid number", required: true },
    { name: "title", label: "Title", required: true },
    { name: "currency_code", label: "Currency", required: true },
    { name: "estimated_value", label: "Estimated value", type: "number" },
    { name: "published_at", label: "Published date", type: "datetime-local" },
    { name: "submission_deadline", label: "Submission deadline", type: "datetime-local" },
    { name: "opening_date", label: "Opening date", type: "datetime-local" },
    { name: "awarded_to", label: "Awarded to supplier ID" },
    { name: "description", label: "Description", textarea: true },
    { name: "notes", label: "Notes", textarea: true },
    { name: "created_by", label: "Created by", required: true }
  ]
};

export const contractsConfig: ProcurementConfig = {
  key: "contracts",
  singular: "contract",
  title: "Contracts",
  description: "Contract agreements and scope of work",
  endpoint: "contracts",
  queryKey: "contracts",
  statuses: ["DRAFT", "ACTIVE", "SUSPENDED", "COMPLETED", "TERMINATED", "CANCELLED"],
  fields: [
    { name: "number", label: "Contract number", required: true },
    { name: "title", label: "Title", required: true },
    { name: "supplier_id", label: "Supplier ID" },
    { name: "currency_code", label: "Currency", required: true },
    { name: "contract_date", label: "Contract date", type: "date" },
    { name: "start_date", label: "Start date", type: "date" },
    { name: "end_date", label: "End date", type: "date" },
    { name: "contract_value", label: "Contract value", type: "number" },
    { name: "retention_percent", label: "Retention percent", type: "number" },
    { name: "payment_terms", label: "Payment terms", textarea: true },
    { name: "scope_of_work", label: "Scope of work", textarea: true },
    { name: "description", label: "Description", textarea: true },
    { name: "notes", label: "Notes", textarea: true },
    { name: "created_by", label: "Created by", required: true }
  ]
};

type Row = Record<string, unknown> & { id: string; number?: string; title?: string; status?: string };

export function ProcurementList({ config }: { config: ProcurementConfig }) {
  const confirmDialog = useConfirmDialog();
  const [page, setPage] = useState(1);
  const [status] = useState("ALL");
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: [config.key, page, status],
    queryFn: async () => {
      const statusQuery = status === "ALL" ? "" : `&status=${encodeURIComponent(status)}`;
      const response = await getApi<Record<string, unknown>>(
        `v1/${config.endpoint}?page=${page}&per_page=${PAGE_SIZE}${statusQuery}`
      );
      const record = response.data as Record<string, unknown>;
      return {
        rows: (record[config.queryKey] as Row[]) ?? [],
        total: (record.meta as { paging?: { total?: number } })?.paging?.total ?? 0
      };
    }
  });
  const remove = useMutation({
    mutationFn: async (row: Row) => deleteApi(`v1/${config.endpoint}/${row.id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [config.key] })
  });

  function exportRows(rows: Row[], filename: string) {
    const escape = (value: unknown) => `"${String(value ?? "").replaceAll('"', '""')}"`;
    const csv = [
      ["Number", "Name / Title", "Status", "Created"],
      ...rows.map((item) => [
        item.number ?? "",
        item.title ?? item.number ?? "",
        item.status ?? "",
        item.created_at ?? ""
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

  async function removeRow(row: Row) {
    if (
      !(await confirmDialog({
        title: `Delete ${config.singular}`,
        description: `Delete ${config.singular} "${String(row.number ?? row.title ?? row.id)}"?`
      }))
    )
      return;

    try {
      await remove.mutateAsync(row);
      notifySuccess(`${config.singular} deleted`);
    } catch (error) {
      notifyError(toApiError(error).message);
    }
  }

  return (
    <FeatureLayout
      icon="procurement"
      title={config.title}
      description={config.description}
      action={
        <EntityPageActions
          createAction={
            <Button asChild>
              <a href={`/dashboard/${config.endpoint}/create`}>
                <Plus aria-hidden="true" />
                Create {config.singular}
              </a>
            </Button>
          }
          onExportAll={() => exportRows(query.data?.rows ?? [], `${config.key}.csv`)}
          onRefresh={() => {
            void queryClient.invalidateQueries({ queryKey: [config.key] });
            notifySuccess(`${config.title.slice(0, -1)} list refreshed`);
          }}
        />
      }>
      <DataTable
        data={query.data?.rows ?? []}
        selectable
        selectionActions={(selectedRows, clearSelection) => (
          <EntitySelectionActions
            selectedRows={selectedRows}
            clearSelection={clearSelection}
            onExport={(rows) => exportRows(rows, `selected-${config.key}.csv`)}
          />
        )}
        isLoading={query.isLoading}
        isError={query.isError}
        loadingMessage={`Loading ${config.title.toLowerCase()}...`}
        errorMessage={`Could not load ${config.title.toLowerCase()}.`}
        emptyMessage={`No ${config.title.toLowerCase()} found.`}
        columns={[
          { header: "Number", accessor: "number", cell: (row) => String(row.number ?? "—") },
          {
            header: config.title === "Requisitions" ? "Title" : "Name / Title",
            accessor: "title",
            cell: (row) => String(row.title ?? row.number ?? "—")
          },
          { header: "Status", accessor: "status", cell: (row) => String(row.status ?? "—") },
          { header: "Created", accessor: "created_at", cell: (row) => String(row.created_at ?? "—").slice(0, 10) },
          {
            header: <span className="block text-right">Actions</span>,
            className: "text-right",
            cell: (row) => (
              <div className="flex justify-end gap-1">
                <Button asChild size="icon-sm" variant="ghost" aria-label={`View ${config.singular}`}>
                  <a href={`/dashboard/${config.endpoint}/$id`.replace("$id", row.id)}>
                    <Eye aria-hidden="true" />
                  </a>
                </Button>
                <Button
                  size="icon-sm"
                  variant="ghost"
                  aria-label={`Delete ${config.singular}`}
                  disabled={remove.isPending}
                  onClick={() => void removeRow(row)}>
                  <Trash2 aria-hidden="true" />
                </Button>
              </div>
            )
          }
        ]}
      />
      <DataPagination
        page={page}
        pageSize={PAGE_SIZE}
        totalCount={query.data?.total ?? 0}
        itemLabel={config.title.toLowerCase()}
        onPageChange={setPage}
      />
    </FeatureLayout>
  );
}
