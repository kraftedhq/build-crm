import { type SubmitEvent, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate, useParams } from "@tanstack/react-router";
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
import usePostRequest from "@/hooks/use-post-request";
import { notifyError, notifySuccess } from "@/lib/utils";
import { deleteApi } from "@/services/api-service";
import type { Quotation, QuotationPayload } from "@/types";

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
  const confirmDialog = useConfirmDialog();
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
    mutationFn: (id: string) => deleteApi(`quotations/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["quotations"] })
  });
  const quotations = data?.data ?? [];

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
        <Button asChild>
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
            { header: "Customer", accessor: "customer", cell: (quotation) => quotation.customer || "—" },
            {
              header: "Status",
              accessor: "status",
              cell: (quotation) => (
                <span className={quotation.status === "CONVERTED" ? "text-emerald-700" : "text-muted-foreground"}>
                  {quotation.status}
                </span>
              )
            },
            {
              header: "Building type",
              accessor: "building_type",
              cell: (quotation) => quotation.building_type || "—"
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

export function QuotationCreatePage() {
  const navigate = useNavigate();
  const createQuotation = usePostRequest({ url: "quotations", queryKey: "quotations" });

  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const value = (name: string) => String(formData.get(name) ?? "").trim();
    const payload: QuotationPayload = {
      first_name: value("first_name"),
      other_name: value("other_name"),
      email_address: value("email_address"),
      status: value("status") as QuotationPayload["status"],
      phone_number: value("phone_number"),
      street_address: value("street_address"),
      city: value("city"),
      province: value("province"),
      quotation_total: Number(formData.get("quotation_total") || 0),
      postal_code: value("postal_code"),
      building_type: value("building_type")
    };
    void saveQuotation(payload);
  }

  async function saveQuotation(payload: QuotationPayload) {
    try {
      await createQuotation.mutateAsync(payload);
      notifySuccess("Quotation created");
      await navigate({ to: "/dashboard/quotations" });
    } catch (error) {
      notifyError(error instanceof Error ? error.message : "Quotation could not be created");
    }
  }

  return (
    <section className="max-w-4xl space-y-5">
      <header>
        <h1 className="text-xl font-semibold">Create quotation</h1>
        <p className="text-muted-foreground mt-1 text-sm">Add the customer contact and quotation details.</p>
      </header>
      <form className="space-y-6" onSubmit={submit}>
        <div>
          <h2 className="mb-3 text-sm font-semibold">Customer details</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField id="first_name" label="First name" required />
            <FormField id="other_name" label="Last name" required />
            <FormField id="email_address" label="Email address" type="email" required />
            <FormField id="phone_number" label="Phone number" type="tel" />
            <FormField id="street_address" label="Street address" required />
            <FormField id="postal_code" label="Postal code" />
            <FormField id="city" label="City" />
            <FormField id="province" label="Province / county" />
          </div>
        </div>

        <div>
          <h2 className="mb-3 text-sm font-semibold">Quotation details</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="building_type">
                Building type <span className="text-destructive">*</span>
              </Label>
              <Input id="building_type" name="building_type" required maxLength={255} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="quotation_total">Quotation total</Label>
              <Input id="quotation_total" name="quotation_total" type="number" min="0" step="0.01" defaultValue="0" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="status">Status</Label>
              <Select name="status" defaultValue="DRAFT">
                <SelectTrigger id="status" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {quotationStatuses.slice(1).map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        <div className="flex gap-2">
          <Button type="submit" disabled={createQuotation.isPending}>
            {createQuotation.isPending ? "Creating..." : "Create quotation"}
          </Button>
          <Button type="button" variant="outline" onClick={() => navigate({ to: "/dashboard/quotations" })}>
            Cancel
          </Button>
        </div>
      </form>
    </section>
  );
}

export function QuotationDetailsPage({ id }: { id: string }) {
  const { data, isLoading, isError } = useGetRequest<Quotation>(`quotations/${id}`, `quotation-${id}`, {
    id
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

function FormField({
  id,
  label,
  required = false,
  type = "text"
}: {
  id: string;
  label: string;
  required?: boolean;
  type?: string;
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>
        {label} {required && <span className="text-destructive">*</span>}
      </Label>
      <Input id={id} name={id} type={type} required={required} maxLength={255} />
    </div>
  );
}

export function QuotationDetailsRoutePage() {
  const { id } = useParams({ from: "/dashboard/quotations/$id" });
  return <QuotationDetailsPage id={id} />;
}
