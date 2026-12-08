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
import type { Customer } from "@/types";

const PAGE_SIZE = 20;

export function Customers() {
  const confirmDialog = useConfirmDialog();
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const url = searchTerm
    ? `customers/search?query=${encodeURIComponent(searchTerm)}`
    : `customers?page=${page}&per_page=${PAGE_SIZE}&status=${encodeURIComponent(status)}`;
  const { data, isError, isLoading } = useGetRequest<Customer[]>(url, "customers", {
    page,
    status,
    searchTerm,
    queryKey: "customers"
  });
  const queryClient = useQueryClient();
  const deleteCustomer = useMutation({
    mutationFn: (id: string) => deleteApi(`customers/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["customers"] })
  });
  const customers = data?.data ?? [];

  function submitSearch(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setPage(1);
    setSearchTerm(searchInput.trim());
  }

  async function removeCustomer(id: string) {
    if (
      !(await confirmDialog({
        title: "Delete customer",
        description: "Delete this customer? This action cannot be undone."
      }))
    )
      return;

    try {
      await deleteCustomer.mutateAsync(id);
      notifySuccess("Customer deleted");
    } catch {
      notifyError("Customer could not be deleted");
    }
  }

  return (
    <FeatureLayout
      icon="customers"
      title="Customers"
      description="Customer records and contact details"
      action={
        <Button type="button" onClick={() => void navigate({ to: "/dashboard/customers/create" })}>
          <Plus aria-hidden="true" />
          Add customer
        </Button>
      }>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <form className="flex w-full max-w-md gap-2" onSubmit={submitSearch}>
          <Input
            aria-label="Search customers"
            placeholder="Search name, email or customer number"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
          />
          <Button type="submit" variant="outline" aria-label="Search">
            <Search aria-hidden="true" />
          </Button>
        </form>
        <div className="text-muted-foreground flex items-center gap-2 text-sm">
          <Label htmlFor="customer-status">Status</Label>
          <Select
            value={status || "ALL"}
            onValueChange={(value) => {
              setPage(1);
              setSearchTerm("");
              setSearchInput("");
              setStatus(value === "ALL" ? "" : value);
            }}>
            <SelectTrigger id="customer-status" className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All statuses</SelectItem>
              <SelectItem value="ACTIVE">Active</SelectItem>
              <SelectItem value="INACTIVE">Inactive</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="bg-background overflow-hidden">
        <DataTable
          data={customers}
          isLoading={isLoading}
          isError={isError}
          loadingMessage="Loading customers..."
          errorMessage="Could not load customers."
          emptyMessage="No customers found."
          columns={[
            {
              header: "Customer no.",
              accessor: "generated_customer_number",
              cell: (customer) => customer.generated_customer_number || "N/A"
            },
            {
              header: "Name",
              cell: (customer) => customer.name || `${customer.first_name} ${customer.other_name}`.trim()
            },
            {
              header: "Status",
              accessor: "status",
              cell: (customer) => (
                <span className={customer.status === "ACTIVE" ? "text-emerald-700" : "text-muted-foreground"}>
                  {customer.status}
                </span>
              )
            },
            { header: "City", accessor: "city", cell: (customer) => customer.city || "—" },
            { header: "Phone", accessor: "phone_number", cell: (customer) => customer.phone_number || "—" },
            {
              header: <span className="block text-right">Actions</span>,
              className: "text-right",
              cell: (customer) => (
                <div className="flex justify-end gap-1">
                  <Button asChild size="icon-sm" variant="ghost" aria-label={`View ${customer.name || "customer"}`}>
                    <Link to="/dashboard/customers/$id" params={{ id: customer.id }}>
                      <Eye aria-hidden="true" />
                    </Link>
                  </Button>
                  <Button asChild size="icon-sm" variant="ghost" aria-label={`Edit ${customer.name || "customer"}`}>
                    <Link to="/dashboard/customers/edit/$id" params={{ id: customer.id }}>
                      <Pencil aria-hidden="true" />
                    </Link>
                  </Button>
                  <Button
                    size="icon-sm"
                    variant="ghost"
                    aria-label={`Delete ${customer.name || "customer"}`}
                    disabled={deleteCustomer.isPending}
                    onClick={() => removeCustomer(customer.id)}>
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
        totalCount={data?.total ?? customers.length}
        itemLabel="customers"
        disabled={Boolean(searchTerm)}
        onPageChange={setPage}
      />
    </FeatureLayout>
  );
}
