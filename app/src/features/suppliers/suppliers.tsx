import { type SubmitEvent, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { Eye, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { useConfirmDialog } from "@/components/confirm-dialog";
import { DataPagination } from "@/components/data-pagination";
import { FeatureLayout } from "@/components/layouts/feature-layout";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import useGetRequest from "@/hooks/use-get-request";
import { notifyError, notifySuccess } from "@/lib/utils";
import { deleteApi } from "@/services/api-service";
import type { Supplier } from "@/types";

const PAGE_SIZE = 20;

export function Suppliers() {
  const confirmDialog = useConfirmDialog();
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const [nameInput, setNameInput] = useState("");
  const [name, setName] = useState("");
  const url = `suppliers?page=${page}&per_page=${PAGE_SIZE}&name=${encodeURIComponent(name)}&status=${encodeURIComponent(status)}`;
  const { data, isError, isLoading } = useGetRequest<Supplier[]>(url, "suppliers", {
    page,
    name,
    status,
    queryKey: "suppliers"
  });
  const queryClient = useQueryClient();
  const deleteSupplier = useMutation({
    mutationFn: (number: string) => deleteApi(`suppliers/${number}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["suppliers"] })
  });
  const suppliers = data?.data ?? [];

  function submitFilter(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setPage(1);
    setName(nameInput.trim());
  }

  async function removeSupplier(supplier: Supplier) {
    if (
      !(await confirmDialog({
        title: "Delete supplier",
        description: `Delete supplier "${supplier.name}"? This action cannot be undone.`
      }))
    )
      return;

    try {
      await deleteSupplier.mutateAsync(supplier.id);
      notifySuccess("Supplier deleted");
    } catch {
      notifyError("Supplier could not be deleted");
    }
  }

  return (
    <FeatureLayout
      icon="suppliers"
      title="Suppliers"
      description="Supplier records, contacts and addresses"
      action={
        <Button type="button" onClick={() => void navigate({ to: "/dashboard/suppliers/create" })}>
          <Plus aria-hidden="true" />
          Add supplier
        </Button>
      }>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <form className="flex w-full max-w-md gap-2" onSubmit={submitFilter}>
          <Input
            aria-label="Filter by supplier name"
            placeholder="Filter by exact supplier name"
            value={nameInput}
            onChange={(event) => setNameInput(event.target.value)}
          />
          <Button type="submit" variant="outline" aria-label="Filter suppliers">
            <Search aria-hidden="true" />
          </Button>
        </form>
        <div className="text-muted-foreground flex items-center gap-2 text-sm">
          <Label htmlFor="supplier-status">Status</Label>
          <Select
            value={status || "ALL"}
            onValueChange={(value) => {
              setPage(1);
              setStatus(value === "ALL" ? "" : value);
            }}>
            <SelectTrigger id="supplier-status" className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">ALL STATUSES</SelectItem>
              <SelectItem value="ACTIVE">ACTIVE</SelectItem>
              <SelectItem value="INACTIVE">INACTIVE</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="bg-background overflow-hidden">
        <DataTable
          data={suppliers}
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
            },
            {
              header: <span className="block text-right">Actions</span>,
              className: "text-right",
              cell: (supplier) => (
                <div className="flex justify-end gap-1">
                  <Button asChild size="icon-sm" variant="ghost" aria-label={`View ${supplier.name}`}>
                    <Link to="/dashboard/suppliers/$id" params={{ id: supplier.id }}>
                      <Eye aria-hidden="true" />
                    </Link>
                  </Button>
                  <Button asChild size="icon-sm" variant="ghost" aria-label={`Edit ${supplier.name}`}>
                    <Link to="/dashboard/suppliers/edit/$id" params={{ id: supplier.id }}>
                      <Pencil aria-hidden="true" />
                    </Link>
                  </Button>
                  <Button
                    size="icon-sm"
                    variant="ghost"
                    aria-label={`Delete ${supplier.name}`}
                    disabled={deleteSupplier.isPending}
                    onClick={() => removeSupplier(supplier)}>
                    <Trash2 aria-hidden="true" />
                  </Button>
                </div>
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
