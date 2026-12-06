import { type SubmitEvent, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate, useParams } from "@tanstack/react-router";
import { Eye, Plus, Trash2 } from "lucide-react";
import { useConfirmDialog } from "@/components/confirm-dialog";
import { DataPagination } from "@/components/data-pagination";
import { FeatureLayout } from "@/components/layouts/feature-layout";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { notifyError, notifySuccess } from "@/lib/utils";
import { deleteApi, getApi, patchApi, postApi, toApiError } from "@/services/api-service";

const PAGE_SIZE = 20;

interface ProcurementConfig {
  key: string;
  singular: string;
  title: string;
  description: string;
  endpoint: string;
  responseKey: string;
  statuses: readonly string[];
  fields: Array<{ name: string; label: string; type?: string; required?: boolean; textarea?: boolean }>;
}

export const requisitionsConfig: ProcurementConfig = {
  key: "requisitions",
  singular: "requisition",
  title: "Requisitions",
  description: "Request materials, services and approvals",
  endpoint: "requisitions",
  responseKey: "requisitions",
  statuses: ["DRAFT", "PENDING", "APPROVED", "REJECTED", "CANCELLED", "COMPLETED"],
  fields: [
    { name: "number", label: "Requisition number", required: true },
    { name: "title", label: "Title", required: true },
    { name: "department", label: "Department" },
    { name: "requested_by", label: "Requested by", required: true },
    { name: "approved_by", label: "Approved by" },
    { name: "required_date", label: "Required date", type: "date" },
    { name: "description", label: "Description", textarea: true },
    { name: "notes", label: "Notes", textarea: true }
  ]
};

export const purchasingConfig: ProcurementConfig = {
  key: "purchase_orders",
  singular: "purchase order",
  title: "Purchasing",
  description: "Purchase orders and supplier commitments",
  endpoint: "purchasing",
  responseKey: "purchase_orders",
  statuses: ["DRAFT", "SENT", "ACKNOWLEDGED", "PARTIALLY_RECEIVED", "RECEIVED", "CANCELLED", "CLOSED"],
  fields: [
    { name: "number", label: "Purchase order number", required: true },
    { name: "supplier_id", label: "Supplier ID" },
    { name: "requisition_id", label: "Requisition ID" },
    { name: "currency_code", label: "Currency", required: true },
    { name: "order_date", label: "Order date", type: "date" },
    { name: "expected_date", label: "Expected date", type: "date" },
    { name: "subtotal", label: "Subtotal", type: "number" },
    { name: "tax_total", label: "Tax total", type: "number" },
    { name: "grand_total", label: "Grand total", type: "number" },
    { name: "payment_terms", label: "Payment terms", textarea: true },
    { name: "delivery_address", label: "Delivery address", textarea: true },
    { name: "notes", label: "Notes", textarea: true },
    { name: "created_by", label: "Created by", required: true }
  ]
};

export const biddingConfig: ProcurementConfig = {
  key: "bids",
  singular: "bid",
  title: "Bidding",
  description: "Bid packages, submissions and awards",
  endpoint: "bidding",
  responseKey: "bids",
  statuses: ["DRAFT", "OPEN", "CLOSED", "EVALUATION", "AWARDED", "CANCELLED"],
  fields: [
    { name: "number", label: "Bid number", required: true },
    { name: "title", label: "Title", required: true },
    { name: "currency_code", label: "Currency", required: true },
    { name: "estimated_value", label: "Estimated value", type: "number" },
    { name: "published_at", label: "Published date", type: "datetime-local" },
    { name: "submission_deadline", label: "Submission deadline", type: "datetime-local" },
    { name: "opening_date", label: "Opening date", type: "datetime-local" },
    { name: "awarded_to", label: "Awarded to supplier ID" },
    { name: "description", label: "Description", textarea: true },
    { name: "notes", label: "Notes", textarea: true },
    { name: "created_by", label: "Created by", required: true }
  ]
};

export const subcontractsConfig: ProcurementConfig = {
  key: "subcontracts",
  singular: "subcontract",
  title: "Subcontracts",
  description: "Subcontract agreements and scope of work",
  endpoint: "subcontracts",
  responseKey: "subcontracts",
  statuses: ["DRAFT", "ACTIVE", "SUSPENDED", "COMPLETED", "TERMINATED", "CANCELLED"],
  fields: [
    { name: "number", label: "Subcontract number", required: true },
    { name: "title", label: "Title", required: true },
    { name: "supplier_id", label: "Supplier ID" },
    { name: "currency_code", label: "Currency", required: true },
    { name: "contract_date", label: "Contract date", type: "date" },
    { name: "start_date", label: "Start date", type: "date" },
    { name: "end_date", label: "End date", type: "date" },
    { name: "contract_value", label: "Contract value", type: "number" },
    { name: "retention_percent", label: "Retention percent", type: "number" },
    { name: "payment_terms", label: "Payment terms", textarea: true },
    { name: "scope_of_work", label: "Scope of work", textarea: true },
    { name: "description", label: "Description", textarea: true },
    { name: "notes", label: "Notes", textarea: true },
    { name: "created_by", label: "Created by", required: true }
  ]
};

type Row = Record<string, unknown> & { id: string; number?: string; title?: string; status?: string };

export function ProcurementList({ config }: { config: ProcurementConfig }) {
  const confirmDialog = useConfirmDialog();
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("ALL");
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: [config.key, page, status],
    queryFn: async () => {
      const statusQuery = status === "ALL" ? "" : `&status=${encodeURIComponent(status)}`;
      const response = await getApi<Record<string, unknown>>(
        `v1/${config.endpoint}?page=${page}&per_page=${PAGE_SIZE}${statusQuery}`
      );
      const record = response.data as Record<string, unknown>;
      return {
        rows: (record[config.responseKey] as Row[]) ?? [],
        total: (record.meta as { paging?: { total?: number } })?.paging?.total ?? 0
      };
    }
  });
  const remove = useMutation({
    mutationFn: async (row: Row) => deleteApi(`v1/${config.endpoint}/${row.id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [config.key] })
  });

  async function removeRow(row: Row) {
    if (
      !(await confirmDialog({
        title: `Delete ${config.singular}`,
        description: `Delete ${config.singular} "${String(row.number ?? row.title ?? row.id)}"?`
      }))
    )
      return;

    try {
      await remove.mutateAsync(row);
      notifySuccess(`${config.singular} deleted`);
    } catch (error) {
      notifyError(toApiError(error).message);
    }
  }

  return (
    <FeatureLayout
      icon="procurement"
      title={config.title}
      description={config.description}
      action={
        <Button asChild>
          <a href={`/dashboard/${config.endpoint}/create`}>
            <Plus aria-hidden="true" />
            Create {config.singular}
          </a>
        </Button>
      }>
      <div className="mb-4 flex items-center justify-end gap-2 text-sm">
        <Label htmlFor={`${config.key}-status`}>Status</Label>
        <Select
          value={status}
          onValueChange={(value) => {
            setPage(1);
            setStatus(value);
          }}>
          <SelectTrigger id={`${config.key}-status`} className="w-44">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All statuses</SelectItem>
            {config.statuses.map((item) => (
              <SelectItem key={item} value={item}>
                {item.replaceAll("_", " ")}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <DataTable
        data={query.data?.rows ?? []}
        isLoading={query.isLoading}
        isError={query.isError}
        loadingMessage={`Loading ${config.title.toLowerCase()}...`}
        errorMessage={`Could not load ${config.title.toLowerCase()}.`}
        emptyMessage={`No ${config.title.toLowerCase()} found.`}
        columns={[
          { header: "Number", accessor: "number", cell: (row) => String(row.number ?? "—") },
          {
            header: config.title === "Requisitions" ? "Title" : "Name / Title",
            accessor: "title",
            cell: (row) => String(row.title ?? row.number ?? "—")
          },
          { header: "Status", accessor: "status", cell: (row) => String(row.status ?? "—") },
          { header: "Created", accessor: "created_at", cell: (row) => String(row.created_at ?? "—").slice(0, 10) },
          {
            header: <span className="block text-right">Actions</span>,
            className: "text-right",
            cell: (row) => (
              <div className="flex justify-end gap-1">
                <Button asChild size="icon-sm" variant="ghost" aria-label={`View ${config.singular}`}>
                  <a href={`/dashboard/${config.endpoint}/$id`.replace("$id", row.id)}>
                    <Eye aria-hidden="true" />
                  </a>
                </Button>
                <Button
                  size="icon-sm"
                  variant="ghost"
                  aria-label={`Delete ${config.singular}`}
                  disabled={remove.isPending}
                  onClick={() => void removeRow(row)}>
                  <Trash2 aria-hidden="true" />
                </Button>
              </div>
            )
          }
        ]}
      />
      <DataPagination
        page={page}
        pageSize={PAGE_SIZE}
        totalCount={query.data?.total ?? 0}
        itemLabel={config.title.toLowerCase()}
        onPageChange={setPage}
      />
    </FeatureLayout>
  );
}

export function ProcurementForm({ config }: { config: ProcurementConfig }) {
  const { id } = useParams({ strict: false });
  const isEditing = typeof id === "string";
  const navigate = useNavigate();
  const detail = useQuery({
    enabled: isEditing,
    queryKey: [config.key, id],
    queryFn: async () => {
      const response = await getApi<Record<string, unknown>>(`v1/${config.endpoint}/${id}`);
      const record = response.data as Record<string, unknown>;
      return (record[config.singular.replace(" ", "_")] as Row) ?? (record[config.responseKey.slice(0, -1)] as Row);
    }
  });
  const createMutation = useMutation({
    mutationFn: async (body: Record<string, unknown>) => postApi(`v1/${config.endpoint}`, body)
  });
  const updateMutation = useMutation({
    mutationFn: async (body: Record<string, unknown>) => patchApi(`v1/${config.endpoint}/${id}`, body)
  });

  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const body: Record<string, unknown> = {};
    config.fields.forEach((field) => {
      const value = String(form.get(field.name) ?? "").trim();
      if (field.type === "number") body[field.name] = value === "" ? 0 : Number(value);
      else if (value !== "") body[field.name] = value;
    });
    body.status = String(form.get("status") ?? "DRAFT");
    body.currency_code = body.currency_code ?? "USD";
    void save(body);
  }

  async function save(body: Record<string, unknown>) {
    try {
      if (isEditing) await updateMutation.mutateAsync(body);
      else await createMutation.mutateAsync(body);
      notifySuccess(`${config.singular} ${isEditing ? "updated" : "created"}`);
      await navigate({ to: `/dashboard/${config.endpoint}` as never });
    } catch (error) {
      notifyError(toApiError(error, `${config.singular} could not be saved`).message);
    }
  }

  if (isEditing && detail.isLoading)
    return <p className="text-muted-foreground text-sm">Loading {config.singular}...</p>;
  if (isEditing && detail.isError)
    return <p className="text-destructive text-sm">Could not load this {config.singular}.</p>;
  const row = detail.data;

  return (
    <FeatureLayout
      icon="procurement"
      title={isEditing ? `Edit ${config.singular}` : `Create ${config.singular}`}
      description={config.description}
      className="max-w-4xl space-y-5">
      <form key={isEditing ? id : "new"} className="grid gap-4 sm:grid-cols-2" onSubmit={submit}>
        {config.fields.map((field) => (
          <div key={field.name} className={field.textarea ? "space-y-1.5 sm:col-span-2" : "space-y-1.5"}>
            <Label htmlFor={field.name}>
              {field.label}
              {field.required && <span className="text-destructive"> *</span>}
            </Label>
            {field.textarea ? (
              <Textarea id={field.name} name={field.name} defaultValue={String(row?.[field.name] ?? "")} />
            ) : (
              <Input
                id={field.name}
                name={field.name}
                type={field.type ?? "text"}
                required={field.required}
                defaultValue={
                  field.name === "currency_code" ? String(row?.currency_code ?? "USD") : String(row?.[field.name] ?? "")
                }
              />
            )}
          </div>
        ))}
        <div className="space-y-1.5">
          <Label htmlFor="status">Status</Label>
          <Select name="status" defaultValue={String(row?.status ?? "DRAFT")}>
            <SelectTrigger id="status">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {config.statuses.map((item) => (
                <SelectItem key={item} value={item}>
                  {item.replaceAll("_", " ")}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex gap-2 sm:col-span-2">
          <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending}>
            {isEditing ? "Save changes" : `Create ${config.singular}`}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => void navigate({ to: `/dashboard/${config.endpoint}` as never })}>
            Cancel
          </Button>
        </div>
      </form>
    </FeatureLayout>
  );
}
