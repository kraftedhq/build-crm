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
import type { Requisition, RequisitionPayload } from "@/types";

export function RequisitionFormPage({ id }: { id?: string }) {
  const editing = Boolean(id);
  const navigate = useNavigate();
  const { data, isLoading, isError } = useGetRequest<Requisition>(id ? `requisitions/${id}` : "", `requisition-${id}`, {
    id,
    enabled: editing
  });
  const create = usePostRequest({ url: "requisitions", queryKey: "requisitions" });
  const update = usePatchRequest<RequisitionPayload>({ url: `requisitions/${id}`, queryKey: "requisitions" });

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const value = (name: string) => String(form.get(name) ?? "").trim();
    const payload: RequisitionPayload = {
      tenant_id: value("tenant_id"),
      project_id: value("project_id") || undefined,
      number: value("number"),
      title: value("title"),
      description: value("description"),
      status: value("status") as RequisitionPayload["status"],
      requested_by: value("requested_by"),
      approved_by: value("approved_by") || undefined,
      department: value("department") || undefined,
      required_date: value("required_date") || undefined,
      submitted_at: value("submitted_at") || undefined,
      approved_at: value("approved_at") || undefined,
      notes: value("notes") || undefined
    };
    try {
      if (id) await update.mutateAsync(payload);
      else await create.mutateAsync(payload);
      notifySuccess(`Requisition ${editing ? "updated" : "created"}`);
      await navigate({ to: "/dashboard/requisitions" });
    } catch (error) {
      notifyError(error instanceof Error ? error.message : "Requisition could not be saved");
    }
  }

  if (editing && isLoading) return <p className="text-muted-foreground text-sm">Loading requisition...</p>;
  if (editing && (isError || !data?.data))
    return <p className="text-destructive text-sm">Could not load this requisition.</p>;
  const item = data?.data;

  return (
    <FeatureLayout
      title={editing ? "Edit requisition" : "Create requisition"}
      description="Request materials, services and approvals"
      className="max-w-3xl space-y-5">
      <form key={id ?? "new-requisition"} className="grid gap-4 sm:grid-cols-2" onSubmit={submit}>
        <div className="space-y-1.5">
          <Label htmlFor="number">Requisition number *</Label>
          <Input id="number" name="number" required defaultValue={item?.number ?? ""} />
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
          <Label htmlFor="requested_by">Requested by *</Label>
          <Input id="requested_by" name="requested_by" required defaultValue={item?.requested_by ?? ""} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="approved_by">Approved by</Label>
          <Input id="approved_by" name="approved_by" defaultValue={item?.approved_by ?? ""} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="department">Department</Label>
          <Input id="department" name="department" defaultValue={item?.department ?? ""} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="required_date">Required date</Label>
          <Input id="required_date" name="required_date" type="date" defaultValue={item?.required_date ?? ""} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="status">Status</Label>
          <Select name="status" defaultValue={item?.status ?? "DRAFT"}>
            <SelectTrigger id="status">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {["DRAFT", "PENDING", "APPROVED", "REJECTED", "CANCELLED", "COMPLETED"].map((status) => (
                <SelectItem key={status} value={status}>
                  {status}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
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
            {editing ? "Save changes" : "Create requisition"}
          </Button>
          <Button type="button" variant="outline" onClick={() => void navigate({ to: "/dashboard/requisitions" })}>
            Cancel
          </Button>
        </div>
      </form>
    </FeatureLayout>
  );
}

export function RequisitionEditPage() {
  const { id } = useParams({ from: "/dashboard/requisitions/$id" });
  return <RequisitionFormPage id={id} />;
}
