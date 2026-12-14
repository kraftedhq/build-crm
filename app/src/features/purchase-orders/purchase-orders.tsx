import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { DataPagination } from "@/components/data-pagination";
import { EntityPageActions, EntitySelectionActions } from "@/components/entity-list-actions";
import { FeatureLayout } from "@/components/layouts/feature-layout";
import { StatusFilter } from "@/components/status-filter";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import useGetRequest from "@/hooks/use-get-request";
import { getCurrencySymbol, notifySuccess } from "@/lib/utils";
import type { PurchaseOrder } from "@/types";

const PAGE_SIZE = 20;

const purchaseStatusOptions = [
  { value: "ALL", label: "All Purchase Orders" },
  { value: "DRAFT", label: "Draft" },
  { value: "SENT", label: "Sent" },
  { value: "ACKNOWLEDGED", label: "Acknowledged" },
  { value: "PARTIALLY_RECEIVED", label: "Partially Received" },
  { value: "RECEIVED", label: "Received" },
  { value: "CANCELLED", label: "Cancelled" },
  { value: "CLOSED", label: "Closed" }
];

export function PurchasingPage() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("ALL");
  const queryClient = useQueryClient();
  const statusQuery = status === "ALL" ? "" : `&status=${encodeURIComponent(status)}`;
  const url = `purchasing?page=${page}&per_page=${PAGE_SIZE}${statusQuery}`;
  const { data, isLoading, isError } = useGetRequest<PurchaseOrder[]>(url, "purchase_orders", {
    page,
    status,
    queryKey: ["purchase_orders"]
  });
  const orders = data?.data ?? [];

  function exportRows(rows: PurchaseOrder[], filename: string) {
    const escape = (value: unknown) => `"${String(value ?? "").replaceAll('"', '""')}"`;
    const csv = [
      ["Number", "Requisition", "Supplier", "Status", "Subtotal", "Tax", "Total", "Created"],
      ...rows.map((item) => [
        item.number,
        item.requisition?.number ?? item.requisition?.title ?? "",
        item.supplier?.name ?? "",
        item.status,
        item.subtotal,
        item.tax_total,
        item.grand_total,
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

  return (
    <FeatureLayout
      icon="purchasing"
      title={
        <StatusFilter
          value={status}
          options={purchaseStatusOptions}
          ariaLabel="Filter purchase orders by status"
          onValueChange={(value) => {
            setStatus(value);
            setPage(1);
          }}
        />
      }
      description="Purchase orders and supplier commitments"
      action={
        <EntityPageActions
          createAction={
            <Button asChild>
              <Link to="/dashboard/purchase-orders/create">
                <Plus aria-hidden="true" />
                New
              </Link>
            </Button>
          }
          onExportAll={() => exportRows(orders, "purchase-orders.csv")}
          onRefresh={() => {
            void queryClient.invalidateQueries({ queryKey: ["purchase_orders"] });
            notifySuccess("Purchase order list refreshed");
          }}
        />
      }>
      <DataTable
        data={orders}
        isLoading={isLoading}
        isError={isError}
        loadingMessage="Loading purchase orders..."
        errorMessage="Could not load purchase orders."
        emptyMessage="No purchase orders found."
        columns={[
          { header: "NO.", accessor: "number", cell: (item) => item.number || "—" },
          {
            header: "Requisition",
            accessor: "requisition",
            cell: (item) => (
              <span className="text-primary font-medium">
                {item.requisition?.number || item.requisition?.title || "—"}
              </span>
            )
          },
          { header: "Supplier", accessor: "supplier", cell: (item) => item.supplier?.name || "—" },
          { header: "Status", accessor: "status", cell: (item) => item.status || "—" },
          {
            header: `Subtotal (${getCurrencySymbol()})`,
            accessor: "subtotal",
            cell: (item) => item.subtotal?.toFixed(2) ?? "0.00"
          },
          {
            header: `Tax (${getCurrencySymbol()})`,
            accessor: "tax_total",
            cell: (item) => item.tax_total?.toFixed(2) ?? "0.00"
          },
          {
            header: `Total (${getCurrencySymbol()})`,
            accessor: "grand_total",
            cell: (item) => item.grand_total?.toFixed(2) ?? "0.00"
          },
          { header: "Created", accessor: "created_at", cell: (item) => item.created_at?.slice(0, 10) || "—" }
        ]}
        selectable
        selectionActions={(selectedRows, clearSelection) => (
          <EntitySelectionActions
            selectedRows={selectedRows}
            clearSelection={clearSelection}
            onExport={(rows) => exportRows(rows, "selected-purchase-orders.csv")}
          />
        )}
      />
      <DataPagination
        page={page}
        pageSize={PAGE_SIZE}
        totalCount={data?.total ?? orders.length}
        itemLabel="purchase orders"
        onPageChange={setPage}
      />
    </FeatureLayout>
  );
}
