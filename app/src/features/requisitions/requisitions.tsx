import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { Eye, Pencil, Plus, Trash2 } from "lucide-react";
import { useConfirmDialog } from "@/components/confirm-dialog";
import { FeatureLayout } from "@/components/layouts/feature-layout";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import useGetRequest from "@/hooks/use-get-request";
import { notifyError, notifySuccess } from "@/lib/utils";
import { deleteApi } from "@/services/api-service";
import type { Requisition } from "@/types";

export function RequisitionsPage() {
  const confirmDialog = useConfirmDialog();
  const { data, isLoading, isError } = useGetRequest<Requisition[]>("requisitions", "requisitions", {
    queryKey: "requisitions"
  });
  const queryClient = useQueryClient();
  const remove = useMutation({
    mutationFn: (id: string) => deleteApi(`requisitions/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["requisitions"] })
  });
  const requisitions = data?.data ?? [];

  async function removeRequisition(item: Requisition) {
    if (
      !(await confirmDialog({
        title: "Delete requisition",
        description: `Delete requisition "${item.title}"?`
      }))
    )
      return;

    try {
      await remove.mutateAsync(item.id);
      notifySuccess("Requisition deleted");
    } catch {
      notifyError("Requisition could not be deleted");
    }
  }

  return (
    <FeatureLayout
      icon="requisitions"
      title="Requisitions"
      description="Request materials, services and approvals"
      action={
        <Button asChild>
          <Link to="/dashboard/requisitions/create">
            <Plus aria-hidden="true" />
            Create requisition
          </Link>
        </Button>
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
          { header: "Required", accessor: "required_date", cell: (item) => item.required_date?.slice(0, 10) || "—" },
          { header: "Project", accessor: "project", cell: (item) => item.project?.name || "—" },
          {
            header: <span className="block text-right">Actions</span>,
            className: "text-right",
            cell: (item) => (
              <div className="flex justify-end gap-1">
                <Button asChild size="icon-sm" variant="ghost" aria-label={`View ${item.number || item.title}`}>
                  <Link to="/dashboard/requisitions/$id" params={{ id: item.id }}>
                    <Eye aria-hidden="true" />
                  </Link>
                </Button>
                <Button asChild size="icon-sm" variant="ghost" aria-label={`Edit ${item.number || item.title}`}>
                  <Link to="/dashboard/requisitions/edit/$id" params={{ id: item.id }}>
                    <Pencil aria-hidden="true" />
                  </Link>
                </Button>
                <Button
                  size="icon-sm"
                  variant="ghost"
                  aria-label={`Delete ${item.id}`}
                  disabled={remove.isPending}
                  onClick={() => void removeRequisition(item)}>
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
