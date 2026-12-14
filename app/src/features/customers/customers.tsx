import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { ChevronDown, Ellipsis, Printer, Trash2, X } from "lucide-react";
import { useConfirmDialog } from "@/components/confirm-dialog";
import { DataPagination } from "@/components/data-pagination";
import { EntityPageActions } from "@/components/entity-list-actions";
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
import { deleteApi, patchApi } from "@/services/api-service";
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
  const updateCustomerStatus = useMutation({
    mutationFn: async ({ customers, status }: { customers: Customer[]; status: "ACTIVE" | "INACTIVE" }) => {
      await Promise.all(
        customers.map((customer) =>
          patchApi(`customers/${customer.id}`, {
            first_name: customer.first_name,
            other_name: customer.other_name,
            email_address: customer.email_address ?? "",
            phone_number: customer.phone_number ?? "",
            street_address: customer.street_address ?? "",
            postal_code: customer.postal_code ?? "",
            city: customer.city ?? "",
            province: customer.province ?? "",
            status
          })
        )
      );
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["customers"] })
  });
  const customers = data?.data ?? [];
  const statusLabel = customerStatusOptions.find((option) => option.value === status)?.label ?? "All Customers";

  async function updateSelectedStatus(
    selectedCustomers: Customer[],
    status: "ACTIVE" | "INACTIVE",
    clearSelection: () => void
  ) {
    try {
      await updateCustomerStatus.mutateAsync({ customers: selectedCustomers, status });
      notifySuccess(
        `${selectedCustomers.length} customer${selectedCustomers.length === 1 ? "" : "s"} marked ${status.toLowerCase()}`
      );
      clearSelection();
    } catch {
      notifyError("Customer statuses could not be updated");
    }
  }

  async function deleteSelected(selectedCustomers: Customer[], clearSelection: () => void) {
    if (
      !(await confirmDialog({
        title: "Delete customers",
        description: `Delete ${selectedCustomers.length} selected customer${selectedCustomers.length === 1 ? "" : "s"}? This action cannot be undone.`
      }))
    )
      return;

    try {
      await Promise.all(selectedCustomers.map((customer) => deleteApi(`customers/${customer.id}`)));
      await queryClient.invalidateQueries({ queryKey: ["customers"] });
      notifySuccess(`${selectedCustomers.length} customer${selectedCustomers.length === 1 ? "" : "s"} deleted`);
      clearSelection();
    } catch {
      notifyError("Selected customers could not be deleted");
    }
  }

  function exportCustomers(exportCustomers: Customer[], filename: string) {
    const escapeCsv = (value: unknown) => {
      const text = String(value ?? "");
      return `"${text.replaceAll('"', '""')}"`;
    };

    const headers = ["Customer no.", "Name", "Status", "Email", "Phone", "City"];
    const rows = exportCustomers.map((customer) => [
      customer.generated_customer_number ?? "",
      customer.name || `${customer.first_name} ${customer.other_name}`.trim(),
      customer.status,
      customer.email_address ?? "",
      customer.phone_number ?? "",
      customer.city ?? ""
    ]);

    const csv = [headers, ...rows].map((row) => row.map(escapeCsv).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  }

  function exportAllCustomers() {
    exportCustomers(customers, "customers.csv");
    notifySuccess(`${customers.length} customer${customers.length === 1 ? "" : "s"} exported`);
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
        <EntityPageActions
          onCreate={() => void navigate({ to: "/dashboard/customers/create" })}
          onExportAll={exportAllCustomers}
          onRefresh={() => {
            void queryClient.invalidateQueries({ queryKey: ["customers"] });
            notifySuccess("Customer list refreshed");
          }}
        />
      }>
      <div className="bg-background overflow-hidden">
        <DataTable
          data={customers}
          isLoading={isLoading}
          isError={isError}
          loadingMessage="Loading customers..."
          errorMessage="Could not load customers."
          emptyMessage="No customers found."
          selectable
          onRowClick={(customer) => void navigate({ to: "/dashboard/customers/$id", params: { id: customer.id } })}
          selectionActions={(selectedCustomers, clearSelection) => (
            <div className="flex min-h-14 flex-wrap items-center gap-2 border-b px-4 py-2">
              <Button variant="outline" size="sm" disabled>
                Bulk Update
              </Button>

              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={updateCustomerStatus.isPending}
                onClick={() => void updateSelectedStatus(selectedCustomers, "ACTIVE", clearSelection)}>
                Mark as Active
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={updateCustomerStatus.isPending}
                onClick={() => void updateSelectedStatus(selectedCustomers, "INACTIVE", clearSelection)}>
                Mark as Inactive
              </Button>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button type="button" variant="outline" size="icon" aria-label="Selected customer actions">
                    <Ellipsis aria-hidden="true" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-48">
                  <DropdownMenuItem onSelect={() => window.print()}>
                    <Printer aria-hidden="true" />
                    Print
                  </DropdownMenuItem>
                  <DropdownMenuItem onSelect={() => void deleteSelected(selectedCustomers, clearSelection)}>
                    <Trash2 className="text-destructive" aria-hidden="true" />
                    Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              <span className="text-muted-foreground ml-auto text-sm">{selectedCustomers.length} selected</span>
              <span className="text-muted-foreground hidden text-xs sm:inline">Esc</span>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label="Clear customer selection"
                onClick={clearSelection}>
                <X className="text-destructive" aria-hidden="true" />
              </Button>
            </div>
          )}
          columns={[
            {
              header: "no.",
              accessor: "generated_customer_number",
              className: "w-32",
              cell: (customer) => customer.generated_customer_number || "N/A"
            },
            {
              header: "Name",
              className: "w-[26%]",
              cell: (customer) => (
                <Link
                  to="/dashboard/customers/$id"
                  params={{ id: customer.id }}
                  className="font-medium text-blue-600 hover:text-blue-700 hover:underline">
                  {customer.name || `${customer.first_name} ${customer.other_name}`.trim()}
                </Link>
              )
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
            { header: "Phone", accessor: "phone_number", cell: (customer) => customer.phone_number || "—" }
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
