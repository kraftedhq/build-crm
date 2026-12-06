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
import type { Bid } from "@/types";

export function BiddingPage() {
  const { data, isLoading, isError } = useGetRequest<Bid[]>("bidding", "bids");
  const queryClient = useQueryClient();
  const remove = useMutation({
    mutationFn: (id: string) => deleteApi(`bidding/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["bids"] })
  });
  const bids = data?.data ?? [];
  const confirmDialog = useConfirmDialog();

  async function removeBid(item: Bid) {
    if (!(await confirmDialog({ title: "Delete bid", description: `Delete bid "${item.id || item.title}"?` }))) return;

    try {
      await remove.mutateAsync(item.id);
      notifySuccess("Bid deleted");
    } catch {
      notifyError("Bid could not be deleted");
    }
  }

  return (
    <FeatureLayout
      icon="bidding"
      title="Bidding"
      description="Bid packages, submissions and awards"
      action={
        <Button asChild>
          <Link to="/dashboard/bidding/create">
            <Plus aria-hidden="true" />
            Create bid
          </Link>
        </Button>
      }>
      <DataTable
        data={bids}
        isLoading={isLoading}
        isError={isError}
        loadingMessage="Loading bids..."
        errorMessage="Could not load bids."
        emptyMessage="No bids found."
        columns={[
          { header: "ID", accessor: "id", cell: (item) => item.id || "—" },
          { header: "Title", accessor: "title", cell: (item) => item.title || "—" },
          { header: "Status", accessor: "status", cell: (item) => item.status || "—" },
          {
            header: "Deadline",
            accessor: "submission_deadline",
            cell: (item) => item.submission_deadline?.slice(0, 10) || "—"
          },
          {
            header: "Estimated value",
            accessor: "estimated_value",
            cell: (item) => item.estimated_value?.toString() ?? "0"
          },
          {
            header: <span className="block text-right">Actions</span>,
            className: "text-right",
            cell: (item) => (
              <div className="flex justify-end gap-1">
                <Button asChild size="icon-sm" variant="ghost" aria-label={`Edit ${item.id}`}>
                  <Link to="/dashboard/bidding/$id" params={{ id: item.id }}>
                    <Pencil aria-hidden="true" />
                  </Link>
                </Button>
                <Button
                  size="icon-sm"
                  variant="ghost"
                  aria-label={`Delete ${item.id}`}
                  disabled={remove.isPending}
                  onClick={() => void removeBid(item)}>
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
