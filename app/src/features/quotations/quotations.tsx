import { type SubmitEvent, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { Eye, Plus, Search, Trash2 } from "lucide-react";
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
import { type Quotation, quotationStatuses } from "@/types";

const PAGE_SIZE = 20;

function customerName(quotation: Quotation) {
  const customer = quotation.customer_details;
  const name = [quotation.first_name, quotation.other_name].filter(Boolean).join(" ").trim();
  const relationName = customer ? [customer.first_name, customer.other_name].filter(Boolean).join(" ").trim() : "";
  return name || relationName || quotation.customer || "—";
}

export function Quotations() {
  const confirmDialog = useConfirmDialog();
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("ALL");
  const [searchInput, setSearchInput] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const statusQuery = status === "ALL" ? "" : `&status=${encodeURIComponent(status)}`;
  const url = `quotations?page=${page}&per_page=${PAGE_SIZE}${statusQuery}`;
  const { data, isError, isLoading } = useGetRequest<Quotation[]>(url, "quotations", {
    page,
    status,
    queryKey: "quotations"
  });
  const queryClient = useQueryClient();
  const deleteQuotation = useMutation({
    mutationFn: (id: string) => deleteApi(`quotations/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["quotations"] })
  });
  const quotations = (data?.data ?? []).filter((quotation) => {
    const term = searchTerm.trim().toLowerCase();
    if (!term) return true;
    return [
      quotation.quotation_number,
      quotation.generated_quotation_number,
      quotation.customer,
      quotation.first_name,
      quotation.other_name,
      quotation.customer_details?.first_name,
      quotation.customer_details?.other_name
    ]
      .filter(Boolean)
      .some((value) => String(value).toLowerCase().includes(term));
  });

  function submitSearch(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setPage(1);
    setSearchTerm(searchInput.trim());
  }

  async function removeQuotation(quotation: Quotation) {
    const label = quotation.id;
    if (
      !(await confirmDialog({
        title: "Delete quotation",
        description: `Delete quotation "${label}"? This action cannot be undone.`
      }))
    )
      return;

    try {
      await deleteQuotation.mutateAsync(quotation.id);
      notifySuccess("Quotation deleted");
    } catch {
      notifyError("Quotation could not be deleted");
    }
  }

  return (
    <FeatureLayout
      icon="quotations"
      title="Quotations"
      description="Customer quotations and lifecycle status"
      action={
        <Button asChild size="sm">
          <Link to="/dashboard/quotations/create">
            <Plus aria-hidden="true" />
            Create quotation
          </Link>
        </Button>
      }>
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

      <div className="bg-background overflow-hidden">
        <DataTable
          data={quotations}
          isLoading={isLoading}
          isError={isError}
          loadingMessage="Loading quotations..."
          errorMessage="Could not load quotations."
          emptyMessage="No quotations found."
          columns={[
            {
              header: "Quotation no.",
              accessor: "generated_quotation_number",
              cell: (quotation) => quotation.generated_quotation_number || quotation.quotation_number || "N/A"
            },
            { header: "Customer", accessor: "customer", cell: (quotation) => customerName(quotation) },
            {
              header: "Status",
              accessor: "status",
              cell: (quotation) => (
                <span className={quotation.status === "CONVERTED" ? "text-success" : "text-muted-foreground"}>
                  {quotation.status}
                </span>
              )
            },

            {
              header: "Created",
              accessor: "created_at",
              cell: (quotation) => quotation.created_at?.slice(0, 10) || "—"
            },
            {
              header: <span className="block text-right">Actions</span>,
              className: "text-right",
              cell: (quotation) => (
                <div className="flex justify-end gap-1">
                  <Button asChild size="icon-sm" variant="ghost" aria-label="View quotation">
                    <Link to="/dashboard/quotations/$id" params={{ id: quotation.id }}>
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
              )
            }
          ]}
        />
      </div>

      <DataPagination
        page={page}
        pageSize={PAGE_SIZE}
        totalCount={data?.total ?? quotations.length}
        itemLabel="quotations"
        disabled={Boolean(searchTerm)}
        onPageChange={setPage}
      />
    </FeatureLayout>
  );
}
