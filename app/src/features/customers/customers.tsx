import { type FormEvent, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { Eye, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { DataPagination } from "@/components/data-pagination";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import useGetRequest from "@/hooks/use-get-request";
import { notifyError, notifySuccess } from "@/lib/utils";
import { deleteApi } from "@/services/api-service";
import type { Customer } from "@/types";

const PAGE_SIZE = 20;

export function CustomersPage() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const url = searchTerm
    ? `customers/search?query=${encodeURIComponent(searchTerm)}`
    : `customers?page=${page}&limit=${PAGE_SIZE}&status=${encodeURIComponent(status)}`;
  const { data, isError, isLoading } = useGetRequest<Customer[]>(url, "customers", { page, status, searchTerm });
  const queryClient = useQueryClient();
  const deleteCustomer = useMutation({
    mutationFn: (number: string) => deleteApi(`customers/${number}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["customers"] })
  });
  const customers = data?.data ?? [];

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPage(1);
    setSearchTerm(searchInput.trim());
  }

  async function removeCustomer(number: string) {
    if (!window.confirm("Delete this customer? This action cannot be undone.")) return;
    try {
      await deleteCustomer.mutateAsync(number);
      notifySuccess("Customer deleted");
    } catch {
      notifyError("Customer could not be deleted");
    }
  }

  return (
    <section className="space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold">Customers</h1>
          <p className="text-muted-foreground mt-1 text-sm">Customer records and contact details</p>
        </div>
        <Button asChild>
          <Link to="/dashboard/customers/create">
            <Plus aria-hidden="true" />
            Add customer
          </Link>
        </Button>
      </header>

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

      <div className="bg-background overflow-hidden rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Customer no.</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>City</TableHead>
              <TableHead>Phone</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading && (
              <TableRow>
                <TableCell colSpan={6} className="text-muted-foreground h-24 text-center">
                  Loading customers...
                </TableCell>
              </TableRow>
            )}
            {isError && (
              <TableRow>
                <TableCell colSpan={6} className="text-destructive h-24 text-center">
                  Could not load customers.
                </TableCell>
              </TableRow>
            )}
            {!isLoading && !isError && customers.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="text-muted-foreground h-24 text-center">
                  No customers found.
                </TableCell>
              </TableRow>
            )}
            {!isError &&
              customers.map((customer) => (
                <TableRow key={customer.number}>
                  <TableCell className="font-medium">{customer.generated_customer_number || "N/A"}</TableCell>
                  <TableCell>{customer.name || `${customer.first_name} ${customer.other_name}`.trim()}</TableCell>
                  <TableCell>
                    <span className={customer.status === "ACTIVE" ? "text-emerald-700" : "text-muted-foreground"}>
                      {customer.status}
                    </span>
                  </TableCell>
                  <TableCell>{customer.city || "—"}</TableCell>
                  <TableCell>{customer.phone_number || "—"}</TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-1">
                      <Button asChild size="icon-sm" variant="ghost" aria-label={`View ${customer.name || "customer"}`}>
                        <Link to="/dashboard/customers/$number" params={{ number: customer.number }}>
                          <Eye aria-hidden="true" />
                        </Link>
                      </Button>
                      <Button asChild size="icon-sm" variant="ghost" aria-label={`Edit ${customer.name || "customer"}`}>
                        <Link to="/dashboard/customers/edit/$number" params={{ number: customer.number }}>
                          <Pencil aria-hidden="true" />
                        </Link>
                      </Button>
                      <Button
                        size="icon-sm"
                        variant="ghost"
                        aria-label={`Delete ${customer.name || "customer"}`}
                        disabled={deleteCustomer.isPending}
                        onClick={() => removeCustomer(customer.number)}>
                        <Trash2 aria-hidden="true" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
          </TableBody>
        </Table>
      </div>

      <DataPagination
        page={page}
        pageSize={PAGE_SIZE}
        totalCount={data?.total ?? customers.length}
        itemLabel="customers"
        disabled={Boolean(searchTerm)}
        onPageChange={setPage}
      />
    </section>
  );
}
