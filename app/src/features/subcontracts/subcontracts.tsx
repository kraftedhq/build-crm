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
import type { Subcontract } from "@/types";

export function SubcontractsPage() {
  const { data, isLoading, isError } = useGetRequest<Subcontract[]>("subcontracts", "subcontracts");
  const queryClient = useQueryClient();
  const remove = useMutation({
    mutationFn: (id: string) => deleteApi(`subcontracts/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["subcontracts"] })
  });
  const subcontracts = data?.data ?? [];
  const confirmDialog = useConfirmDialog();

  async function removeSubcontract(item: Subcontract) {
    if (
      !(await confirmDialog({
        title: "Delete subcontract",
        description: `Delete subcontract "${item.id || item.title}"?`
      }))
    )
      return;
    try {
      await remove.mutateAsync(item.id);
      notifySuccess("Subcontract deleted");
    } catch {
      notifyError("Subcontract could not be deleted");
    }
  }

  return (
    <FeatureLayout
      icon="subcontracts"
      title="Subcontracts"
      description="Subcontract agreements and scope of work"
      action={
        <Button asChild>
          <Link to="/dashboard/subcontracts/create">
            <Plus aria-hidden="true" />
            Create subcontract
          </Link>
        </Button>
      }>
      <DataTable
        data={subcontracts}
        isLoading={isLoading}
        isError={isError}
        loadingMessage="Loading subcontracts..."
        errorMessage="Could not load subcontracts."
        emptyMessage="No subcontracts found."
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
                  <Link to="/dashboard/subcontracts/$id" params={{ id: item.id }}>
                    <Pencil aria-hidden="true" />
                  </Link>
                </Button>
                <Button
                  size="icon-sm"
                  variant="ghost"
                  aria-label={`Delete ${item.id}`}
                  disabled={remove.isPending}
                  onClick={() => void removeSubcontract(item)}>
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
