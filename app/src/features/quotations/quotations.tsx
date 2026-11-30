import { type FormEvent, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link, useParams } from "@tanstack/react-router";
import { Eye, Search, Trash2 } from "lucide-react";
import { DataPagination } from "@/components/data-pagination";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import useGetRequest from "@/hooks/use-get-request";
import { notifyError, notifySuccess } from "@/lib/utils";
import { deleteApi } from "@/services/api-service";
import type { Quotation } from "@/types";

const PAGE_SIZE = 20;

const quotationStatuses = [
  { value: "ALL", label: "All statuses" },
  { value: "DRAFT", label: "Draft" },
  { value: "SENT", label: "Sent" },
  { value: "REVISED", label: "Revised" },
  { value: "EXPIRED", label: "Expired" },
  { value: "CANCELLED", label: "Cancelled" },
  { value: "CONVERTED", label: "Converted" }
];

export function QuotationsPage() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("ALL");
  const [searchInput, setSearchInput] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const statusQuery = status === "ALL" ? "" : `&status=${encodeURIComponent(status)}`;
  const url = searchTerm
    ? `quotations/search?query=${encodeURIComponent(searchTerm)}`
    : `quotations?page=${page}&limit=${PAGE_SIZE}${statusQuery}`;
  const { data, isError, isLoading } = useGetRequest<Quotation[]>(url, "quotations", { page, status, searchTerm });
  const queryClient = useQueryClient();
  const deleteQuotation = useMutation({
    mutationFn: (number: string) => deleteApi(`quotations/${number}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["quotations"] })
  });
  const quotations = data?.data ?? [];

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPage(1);
    setSearchTerm(searchInput.trim());
  }

  async function removeQuotation(quotation: Quotation) {
    const label = quotation.generated_quotation_number || quotation.quotation_number || quotation.number;
    if (!window.confirm(`Delete quotation "${label}"? This action cannot be undone.`)) return;

    try {
      await deleteQuotation.mutateAsync(quotation.number);
      notifySuccess("Quotation deleted");
    } catch {
      notifyError("Quotation could not be deleted");
    }
  }

  return (
    <section className="space-y-5">
      <header>
        <h1 className="text-xl font-semibold">Quotations</h1>
        <p className="text-muted-foreground mt-1 text-sm">Customer quotations and lifecycle status</p>
      </header>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <form className="flex w-full max-w-md gap-2" onSubmit={submitSearch}>
          <Input
            aria-label="Search quotations"
            placeholder="Search quotation number"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
          />
          <Button type="submit" variant="outline" aria-label="Search">
            <Search aria-hidden="true" />
          </Button>
        </form>

        <div className="text-muted-foreground flex items-center gap-2 text-sm">
          <Label htmlFor="quotation-status">Status</Label>
          <Select
            value={status}
            onValueChange={(value) => {
              setPage(1);
              setSearchTerm("");
              setSearchInput("");
              setStatus(value);
            }}>
            <SelectTrigger id="quotation-status" className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {quotationStatuses.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="bg-background overflow-hidden rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Quotation no.</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Building type</TableHead>
              <TableHead>Created</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading && (
              <TableRow>
                <TableCell colSpan={6} className="text-muted-foreground h-24 text-center">
                  Loading quotations...
                </TableCell>
              </TableRow>
            )}
            {isError && (
              <TableRow>
                <TableCell colSpan={6} className="text-destructive h-24 text-center">
                  Could not load quotations.
                </TableCell>
              </TableRow>
            )}
            {!isLoading && !isError && quotations.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="text-muted-foreground h-24 text-center">
                  No quotations found.
                </TableCell>
              </TableRow>
            )}
            {!isError &&
              quotations.map((quotation) => (
                <TableRow key={quotation.number}>
                  <TableCell className="font-medium">
                    {quotation.generated_quotation_number || quotation.quotation_number || "N/A"}
                  </TableCell>
                  <TableCell>{quotation.customer || "—"}</TableCell>
                  <TableCell>
                    <span className={quotation.status === "CONVERTED" ? "text-emerald-700" : "text-muted-foreground"}>
                      {quotation.status}
                    </span>
                  </TableCell>
                  <TableCell>{quotation.building_type || "—"}</TableCell>
                  <TableCell>{quotation.created_at?.slice(0, 10) || "—"}</TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-1">
                      <Button asChild size="icon-sm" variant="ghost" aria-label="View quotation">
                        <Link to="/dashboard/quotations/$number" params={{ number: quotation.number }}>
                          <Eye aria-hidden="true" />
                        </Link>
                      </Button>
                      <Button
                        size="icon-sm"
                        variant="ghost"
                        aria-label="Delete quotation"
                        disabled={deleteQuotation.isPending}
                        onClick={() => removeQuotation(quotation)}>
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
        totalCount={data?.total ?? quotations.length}
        itemLabel="quotations"
        disabled={Boolean(searchTerm)}
        onPageChange={setPage}
      />
    </section>
  );
}

export function QuotationDetailsPage({ number }: { number: string }) {
  const { data, isLoading, isError } = useGetRequest<Quotation>(`quotations/${number}`, `quotation-${number}`, {
    number
  });
  const quotation = data?.data;

  if (isLoading) return <p className="text-muted-foreground text-sm">Loading quotation...</p>;
  if (isError || !quotation) return <p className="text-destructive text-sm">Could not load this quotation.</p>;

  return (
    <section className="max-w-4xl space-y-5">
      <header>
        <h1 className="text-xl font-semibold">
          {quotation.generated_quotation_number || quotation.quotation_number || "Quotation"}
        </h1>
        <p className="text-muted-foreground mt-1 text-sm">Quotation details</p>
      </header>

      <div className="grid gap-4 rounded-md border p-5 sm:grid-cols-2">
        <Detail label="Customer" value={quotation.customer} />
        <Detail label="Status" value={quotation.status} />
        <Detail label="Building type" value={quotation.building_type} />
        <Detail label="Email" value={quotation.email_address} />
        <Detail label="Phone" value={quotation.phone_number} />
        <Detail
          label="Address"
          value={[quotation.street_address, quotation.city, quotation.province, quotation.postal_code]
            .filter(Boolean)
            .join(", ")}
        />
        <Detail label="Created" value={quotation.created_at?.slice(0, 10)} />
        <Detail label="Updated" value={quotation.updated_at?.slice(0, 10)} />
      </div>

      <Button asChild variant="outline">
        <Link to="/dashboard/quotations">Back to quotations</Link>
      </Button>
    </section>
  );
}

function Detail({ label, value }: { label: string; value?: string }) {
  return (
    <div>
      <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">{label}</p>
      <p className="mt-1 text-sm">{value || "—"}</p>
    </div>
  );
}

export function QuotationDetailsRoutePage() {
  const { number } = useParams({ from: "/dashboard/quotations/$number" });
  return <QuotationDetailsPage number={number} />;
}
