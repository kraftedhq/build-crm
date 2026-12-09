import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { useConfirmDialog } from "@/components/confirm-dialog";
import { FeatureLayout } from "@/components/layouts/feature-layout";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import useGetRequest from "@/hooks/use-get-request";
import { notifyError, notifySuccess } from "@/lib/utils";
import { deleteApi } from "@/services/api-service";
import type { Contract } from "@/types";

export function ContractsPage() {
  const { data, isLoading, isError } = useGetRequest<Contract[]>("contracts", "contracts");
  const queryClient = useQueryClient();
  const remove = useMutation({
    mutationFn: (id: string) => deleteApi(`contracts/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["contracts"] })
  });
  const contracts = data?.data ?? [];
  const confirmDialog = useConfirmDialog();

  async function removeContract(item: Contract) {
    if (
      !(await confirmDialog({
        title: "Delete contract",
        description: `Delete contract "${item.id || item.title}"?`
      }))
    )
      return;
    try {
      await remove.mutateAsync(item.id);
      notifySuccess("Contract deleted");
    } catch {
      notifyError("Contract could not be deleted");
    }
  }

  return (
    <FeatureLayout
      icon="contracts"
      title="Contracts"
      description="Contract agreements and scope of work"
      action={
        <Button asChild>
          <Link to="/dashboard/contracts/create">
            <Plus aria-hidden="true" />
            Create contract
          </Link>
        </Button>
      }>
      <DataTable
        data={contracts}
        isLoading={isLoading}
        isError={isError}
        loadingMessage="Loading contracts..."
        errorMessage="Could not load contracts."
        emptyMessage="No contracts found."
        columns={[
          { header: "ID", accessor: "id", cell: (item) => item.id || "—" },
          { header: "Title", accessor: "title", cell: (item) => item.title || "—" },
          { header: "Supplier", accessor: "supplier_id", cell: (item) => item.supplier_id || "—" },
          { header: "Status", accessor: "status", cell: (item) => item.status || "—" },
          { header: "Value", accessor: "contract_value", cell: (item) => item.contract_value?.toString() ?? "0" },
          {
            header: <span className="block text-right">Actions</span>,
            className: "text-right",
            cell: (item) => (
              <div className="flex justify-end gap-1">
                <Button asChild size="icon-sm" variant="ghost" aria-label={`Edit ${item.id}`}>
                  <Link to="/dashboard/contracts/$id" params={{ id: item.id }}>
                    <Pencil aria-hidden="true" />
                  </Link>
                </Button>
                <Button
                  size="icon-sm"
                  variant="ghost"
                  aria-label={`Delete ${item.id}`}
                  disabled={remove.isPending}
                  onClick={() => void removeContract(item)}>
                  <Trash2 aria-hidden="true" />
                </Button>
              </div>
            )
          }
        ]}
      />
    </FeatureLayout>
  );
}
