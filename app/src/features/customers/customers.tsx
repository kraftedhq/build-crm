import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { ChevronDown, Download, Ellipsis, Eye, Pencil, Plus, RefreshCw, Trash2 } from "lucide-react";
import { useConfirmDialog } from "@/components/confirm-dialog";
import { DataPagination } from "@/components/data-pagination";
import { FeatureLayout } from "@/components/layouts/feature-layout";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import useGetRequest from "@/hooks/use-get-request";
import { notifyError, notifySuccess } from "@/lib/utils";
import { deleteApi } from "@/services/api-service";
import type { Customer } from "@/types";

const PAGE_SIZE = 20;

const customerStatusOptions = [
  { value: "ALL", label: "All Customers" },
  { value: "ACTIVE", label: "Active Customers" },
  { value: "INACTIVE", label: "Inactive Customers" }
];

export function Customers() {
  const confirmDialog = useConfirmDialog();
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("ALL");
  const statusQuery = status === "ALL" ? "" : `&status=${encodeURIComponent(status)}`;
  const url = `customers?page=${page}&per_page=${PAGE_SIZE}${statusQuery}`;
  const { data, isError, isLoading } = useGetRequest<Customer[]>(url, "customers", {
    page,
    status,
    queryKey: "customers"
  });
  const queryClient = useQueryClient();
  const deleteCustomer = useMutation({
    mutationFn: (id: string) => deleteApi(`customers/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["customers"] })
  });
  const customers = data?.data ?? [];
  const statusLabel = customerStatusOptions.find((option) => option.value === status)?.label ?? "All Customers";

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
      title={
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="hover:text-foreground flex items-center gap-1.5 text-base font-semibold"
              aria-label="Filter customers by status">
              {statusLabel}
              <ChevronDown className="size-4" aria-hidden="true" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-56">
            <DropdownMenuRadioGroup
              value={status}
              onValueChange={(value) => {
                setStatus(value);
                setPage(1);
              }}>
              {customerStatusOptions.map((option) => (
                <DropdownMenuRadioItem key={option.value} value={option.value}>
                  {option.label}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      }
      description="Customer records and contact details"
      action={
        <div className="flex items-center gap-2">
          <Button type="button" onClick={() => void navigate({ to: "/dashboard/customers/create" })}>
            <Plus aria-hidden="true" />
            New
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button type="button" variant="outline" size="icon" aria-label="Customer page actions">
                <Ellipsis aria-hidden="true" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-52">
              {[
                {
                  label: "Export",
                  icon: Download,
                  action: () => notifySuccess("Customer export started")
                },
                {
                  label: "Refresh List",
                  icon: RefreshCw,
                  action: () => {
                    void queryClient.invalidateQueries({ queryKey: ["customers"] });
                    notifySuccess("Customer list refreshed");
                  }
                }
              ].map(({ label, icon: Icon, action }) => (
                <DropdownMenuItem key={label} onSelect={action}>
                  <Icon aria-hidden="true" />
                  {label}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      }>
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
        disabled={false}
        onPageChange={setPage}
      />
    </FeatureLayout>
  );
}
