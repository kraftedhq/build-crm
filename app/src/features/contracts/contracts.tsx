import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { useConfirmDialog } from "@/components/confirm-dialog";
import { DataPagination } from "@/components/data-pagination";
import { EntityPageActions, EntitySelectionActions } from "@/components/entity-list-actions";
import { FeatureLayout } from "@/components/layouts/feature-layout";
import { StatusFilter } from "@/components/status-filter";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import useGetRequest from "@/hooks/use-get-request";
import { notifyError, notifySuccess } from "@/lib/utils";
import { deleteApi, patchApi } from "@/services/api-service";
import type { Contract, ContractStatus } from "@/types";

const PAGE_SIZE = 20;

const contractStatusOptions = [
  { value: "ALL", label: "All Contracts" },
  { value: "DRAFT", label: "Draft" },
  { value: "ACTIVE", label: "Active" },
  { value: "SUSPENDED", label: "Suspended" },
  { value: "COMPLETED", label: "Completed" },
  { value: "TERMINATED", label: "Terminated" },
  { value: "CANCELLED", label: "Cancelled" }
];

export function ContractsPage() {
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("ALL");
  const url = `contracts?page=${page}&per_page=${PAGE_SIZE}`;
  const { data, isLoading, isError } = useGetRequest<Contract[]>(url, "contracts", {
    page,
    status,
    queryKey: "contracts"
  });
  const queryClient = useQueryClient();
  const confirmDialog = useConfirmDialog();
  const contracts = (data?.data ?? []).filter((item) => status === "ALL" || item.status === status);

  const updateContractStatus = useMutation({
    mutationFn: async ({ items, status }: { items: Contract[]; status: ContractStatus }) => {
      await Promise.all(
        items.map((item) =>
          patchApi(`contracts/${item.id}`, {
            customer_id: item.customer_id ?? item.customer?.id ?? "",
            project_id: item.project_id ?? item.project?.id ?? "",
            supplier_id: item.supplier_id ?? item.supplier?.id ?? "",
            number: item.number,
            title: item.title,
            description: item.description ?? "",
            status,
            contract_date: item.contract_date ?? "",
            start_date: item.start_date ?? "",
            end_date: item.end_date ?? "",
            contract_value: item.contract_value ?? 0,
            retention_percent: item.retention_percent ?? 0,
            payment_terms: item.payment_terms ?? "",
            scope_of_work: item.scope_of_work ?? "",
            notes: item.notes ?? ""
          })
        )
      );
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["contracts"] })
  });

  function exportContracts(rows: Contract[], filename: string) {
    const escape = (value: unknown) => `"${String(value ?? "").replaceAll('"', '""')}"`;
    const csv = [
      ["Number", "Title", "Customer", "Project", "Supplier", "Status", "Value"],
      ...rows.map((item) => [
        item.number,
        item.title,
        item.customer ? `${item.customer.first_name} ${item.customer.other_name}`.trim() : "",
        item.project?.name ?? "",
        item.supplier?.name ?? "",
        item.status,
        item.contract_value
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

  async function updateSelectedStatus(items: Contract[], nextStatus: ContractStatus, clearSelection: () => void) {
    try {
      await updateContractStatus.mutateAsync({ items, status: nextStatus });
      notifySuccess(`${items.length} contract${items.length === 1 ? "" : "s"} marked ${nextStatus.toLowerCase()}`);
      clearSelection();
    } catch {
      notifyError("Selected contract statuses could not be updated");
    }
  }

  async function deleteSelected(items: Contract[], clearSelection: () => void) {
    if (
      !(await confirmDialog({
        title: "Delete contracts",
        description: `Delete ${items.length} selected contract${items.length === 1 ? "" : "s"}? This action cannot be undone.`
      }))
    )
      return;

    try {
      await Promise.all(items.map((item) => deleteApi(`contracts/${item.id}`)));
      await queryClient.invalidateQueries({ queryKey: ["contracts"] });
      notifySuccess(`${items.length} contract${items.length === 1 ? "" : "s"} deleted`);
      clearSelection();
    } catch {
      notifyError("Selected contracts could not be deleted");
    }
  }

  return (
    <FeatureLayout
      icon="contracts"
      title={
        <StatusFilter
          value={status}
          options={contractStatusOptions}
          ariaLabel="Filter contracts by status"
          onValueChange={(value) => {
            setStatus(value);
            setPage(1);
          }}
        />
      }
      description="Contract agreements and scope of work"
      action={
        <EntityPageActions
          createAction={
            <Button asChild>
              <Link to="/dashboard/contracts/create">
                <Plus aria-hidden="true" />
                New
              </Link>
            </Button>
          }
          onExportAll={() => exportContracts(contracts, "contracts.csv")}
          onRefresh={() => {
            void queryClient.invalidateQueries({ queryKey: ["contracts"] });
            notifySuccess("Contract list refreshed");
          }}
        />
      }>
      <DataTable
        data={contracts}
        isLoading={isLoading}
        isError={isError}
        loadingMessage="Loading contracts..."
        errorMessage="Could not load contracts."
        emptyMessage="No contracts found."
        columns={[
          { header: "NO.", accessor: "number", cell: (item) => item.number },
          {
            header: "Title",
            accessor: "title",
            cell: (item) => <span className="text-primary font-medium">{item.title || "—"}</span>
          },
          {
            header: "Customer",
            accessor: "customer",
            cell: (item) => {
              const customer = item.customer;
              return customer ? `${customer.first_name} ${customer.other_name}`.trim() : "—";
            }
          },
          { header: "Project", accessor: "project", cell: (item) => item.project?.name || "—" },
          { header: "Supplier", accessor: "supplier", cell: (item) => item.supplier?.name || "—" },
          { header: "Status", accessor: "status", cell: (item) => item.status || "—" },
          { header: "Value", accessor: "contract_value", cell: (item) => item.contract_value?.toString() ?? "0" }
        ]}
        selectable
        onRowClick={(item) => void navigate({ to: "/dashboard/contracts/$id", params: { id: item.id } })}
        selectionActions={(selectedRows, clearSelection) => (
          <EntitySelectionActions
            selectedRows={selectedRows}
            clearSelection={clearSelection}
            onExport={(rows) => exportContracts(rows, "selected-contracts.csv")}
            onDelete={(rows) => void deleteSelected(rows, clearSelection)}>
            {contractStatusOptions
              .filter((option) => option.value !== "ALL")
              .map((option) => (
                <Button
                  key={option.value}
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={updateContractStatus.isPending}
                  onClick={() =>
                    void updateSelectedStatus(selectedRows, option.value as ContractStatus, clearSelection)
                  }>
                  Mark {option.label.toLowerCase()}
                </Button>
              ))}
          </EntitySelectionActions>
        )}
      />
      <DataPagination
        page={page}
        pageSize={PAGE_SIZE}
        totalCount={data?.total ?? contracts.length}
        itemLabel="contracts"
        onPageChange={setPage}
      />
    </FeatureLayout>
  );
}
