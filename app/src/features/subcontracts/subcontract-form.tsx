import type { SubmitEvent } from "react";
import { useNavigate, useParams } from "@tanstack/react-router";
import { FeatureLayout } from "@/components/layouts/feature-layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import useGetRequest from "@/hooks/use-get-request";
import usePatchRequest from "@/hooks/use-patch-request";
import usePostRequest from "@/hooks/use-post-request";
import { notifyError, notifySuccess } from "@/lib/utils";
import type { Subcontract, SubcontractPayload } from "@/types";

export function SubcontractFormPage({ id }: { id?: string }) {
  const editing = Boolean(id);
  const navigate = useNavigate();
  const { data, isLoading, isError } = useGetRequest<Subcontract>(id ? `subcontracts/${id}` : "", `subcontract-${id}`, {
    id,
    enabled: editing
  });
  const create = usePostRequest({ url: "subcontracts", queryKey: "subcontracts" });
  const update = usePatchRequest<SubcontractPayload>({ url: `subcontracts/${id}`, queryKey: "subcontracts" });

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const value = (name: string) => String(form.get(name) ?? "").trim();
    const payload: SubcontractPayload = {
      tenant_id: value("tenant_id"),
      project_id: value("project_id") || undefined,
      supplier_id: value("supplier_id") || undefined,
      id: value("id"),
      title: value("title"),
      description: value("description"),
      status: value("status") as SubcontractPayload["status"],
      currency_code: value("currency_code") || "USD",
      contract_date: value("contract_date") || undefined,
      start_date: value("start_date") || undefined,
      end_date: value("end_date") || undefined,
      contract_value: Number(form.get("contract_value") || 0),
      retention_percent: Number(form.get("retention_percent") || 0),
      payment_terms: value("payment_terms"),
      scope_of_work: value("scope_of_work"),
      notes: value("notes"),
      created_by: value("created_by")
    };
    try {
      if (id) await update.mutateAsync(payload);
      else await create.mutateAsync(payload);
      notifySuccess(`Subcontract ${editing ? "updated" : "created"}`);
      await navigate({ to: "/dashboard/subcontracts" });
    } catch (error) {
      notifyError(error instanceof Error ? error.message : "Subcontract could not be saved");
    }
  }

  if (editing && isLoading) return <p className="text-muted-foreground text-sm">Loading subcontract...</p>;
  if (editing && (isError || !data?.data))
    return <p className="text-destructive text-sm">Could not load this subcontract.</p>;
  const item = data?.data;

  return (
    <FeatureLayout
      icon="subcontracts"
      title={editing ? "Edit subcontract" : "Create subcontract"}
      description="Subcontract agreements and scope of work"
      className="max-w-3xl space-y-5">
      <form key={id ?? "new-subcontract"} className="grid gap-4 sm:grid-cols-2" onSubmit={submit}>
        <div className="space-y-1.5">
          <Label htmlFor="number">Subcontract number *</Label>
          <Input id="number" name="number" required defaultValue={item?.id ?? ""} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="title">Title *</Label>
          <Input id="title" name="title" required defaultValue={item?.title ?? ""} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="tenant_id">Tenant ID *</Label>
          <Input id="tenant_id" name="tenant_id" required defaultValue={item?.tenant_id ?? ""} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="project_id">Project ID</Label>
          <Input id="project_id" name="project_id" defaultValue={item?.project_id ?? ""} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="supplier_id">Supplier ID</Label>
          <Input id="supplier_id" name="supplier_id" defaultValue={item?.supplier_id ?? ""} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="currency_code">Currency</Label>
          <Input id="currency_code" name="currency_code" defaultValue={item?.currency_code ?? "USD"} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="contract_date">Contract date</Label>
          <Input id="contract_date" name="contract_date" type="date" defaultValue={item?.contract_date ?? ""} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="start_date">Start date</Label>
          <Input id="start_date" name="start_date" type="date" defaultValue={item?.start_date ?? ""} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="end_date">End date</Label>
          <Input id="end_date" name="end_date" type="date" defaultValue={item?.end_date ?? ""} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="contract_value">Contract value</Label>
          <Input
            id="contract_value"
            name="contract_value"
            type="number"
            min="0"
            step="0.01"
            defaultValue={item?.contract_value ?? 0}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="retention_percent">Retention percent</Label>
          <Input
            id="retention_percent"
            name="retention_percent"
            type="number"
            min="0"
            step="0.01"
            defaultValue={item?.retention_percent ?? 0}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="created_by">Created by *</Label>
          <Input id="created_by" name="created_by" required defaultValue={item?.created_by ?? ""} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="status">Status</Label>
          <Select name="status" defaultValue={item?.status ?? "DRAFT"}>
            <SelectTrigger id="status">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {["DRAFT", "ACTIVE", "SUSPENDED", "COMPLETED", "TERMINATED", "CANCELLED"].map((status) => (
                <SelectItem key={status} value={status}>
                  {status}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="payment_terms">Payment terms</Label>
          <Textarea id="payment_terms" name="payment_terms" defaultValue={item?.payment_terms ?? ""} />
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="scope_of_work">Scope of work</Label>
          <Textarea id="scope_of_work" name="scope_of_work" defaultValue={item?.scope_of_work ?? ""} />
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="description">Description</Label>
          <Textarea id="description" name="description" defaultValue={item?.description ?? ""} />
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="notes">Notes</Label>
          <Textarea id="notes" name="notes" defaultValue={item?.notes ?? ""} />
        </div>
        <div className="flex gap-2 sm:col-span-2">
          <Button type="submit" disabled={create.isPending || update.isPending}>
            {editing ? "Save changes" : "Create subcontract"}
          </Button>
          <Button type="button" variant="outline" onClick={() => void navigate({ to: "/dashboard/subcontracts" })}>
            Cancel
          </Button>
        </div>
      </form>
    </FeatureLayout>
  );
}

export function SubcontractEditPage() {
  const { id } = useParams({ from: "/dashboard/subcontracts/$id" });
  return <SubcontractFormPage id={id} />;
}
