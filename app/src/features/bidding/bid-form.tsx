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
import type { Bid, BidPayload } from "@/types";

export function BidFormPage({ id }: { id?: string }) {
  const editing = Boolean(id);
  const navigate = useNavigate();
  const { data, isLoading, isError } = useGetRequest<Bid>(id ? `bidding/${id}` : "", `bid-${id}`, {
    id,
    enabled: editing
  });
  const create = usePostRequest({ url: "bidding", queryKey: "bids" });
  const update = usePatchRequest<BidPayload>({ url: `bidding/${id}`, queryKey: "bids" });

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const value = (name: string) => String(form.get(name) ?? "").trim();
    const payload: BidPayload = {
      tenant_id: value("tenant_id"),
      project_id: value("project_id") || undefined,
      number: value("number"),
      title: value("title"),
      description: value("description"),
      status: value("status") as BidPayload["status"],
      published_at: value("published_at") || undefined,
      submission_deadline: value("submission_deadline") || undefined,
      opening_date: value("opening_date") || undefined,
      awarded_to: value("awarded_to") || undefined,
      currency_code: value("currency_code") || "USD",
      estimated_value: Number(form.get("estimated_value") || 0),
      documents: [],
      notes: value("notes"),
      created_by: value("created_by")
    };
    try {
      if (id) await update.mutateAsync(payload);
      else await create.mutateAsync(payload);
      notifySuccess(`Bid ${editing ? "updated" : "created"}`);
      await navigate({ to: "/dashboard/bidding" });
    } catch (error) {
      notifyError(error instanceof Error ? error.message : "Bid could not be saved");
    }
  }

  if (editing && isLoading) return <p className="text-muted-foreground text-sm">Loading bid...</p>;
  if (editing && (isError || !data?.data)) return <p className="text-destructive text-sm">Could not load this bid.</p>;
  const item = data?.data;

  return (
    <FeatureLayout
      title={editing ? "Edit bid" : "Create bid"}
      description="Bid packages, submissions and awards"
      className="max-w-3xl space-y-5">
      <form key={id ?? "new-bid"} className="grid gap-4 sm:grid-cols-2" onSubmit={submit}>
        <div className="space-y-1.5">
          <Label htmlFor="number">Bid number *</Label>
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
          <Label htmlFor="currency_code">Currency</Label>
          <Input id="currency_code" name="currency_code" defaultValue={item?.currency_code ?? "USD"} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="estimated_value">Estimated value</Label>
          <Input
            id="estimated_value"
            name="estimated_value"
            type="number"
            min="0"
            step="0.01"
            defaultValue={item?.estimated_value ?? 0}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="published_at">Published date</Label>
          <Input id="published_at" name="published_at" type="datetime-local" defaultValue={item?.published_at ?? ""} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="submission_deadline">Submission deadline</Label>
          <Input
            id="submission_deadline"
            name="submission_deadline"
            type="datetime-local"
            defaultValue={item?.submission_deadline ?? ""}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="opening_date">Opening date</Label>
          <Input id="opening_date" name="opening_date" type="datetime-local" defaultValue={item?.opening_date ?? ""} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="awarded_to">Awarded to supplier ID</Label>
          <Input id="awarded_to" name="awarded_to" defaultValue={item?.awarded_to ?? ""} />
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
              {["DRAFT", "OPEN", "CLOSED", "EVALUATION", "AWARDED", "CANCELLED"].map((status) => (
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
            {editing ? "Save changes" : "Create bid"}
          </Button>
          <Button type="button" variant="outline" onClick={() => void navigate({ to: "/dashboard/bidding" })}>
            Cancel
          </Button>
        </div>
      </form>
    </FeatureLayout>
  );
}

export function BidEditPage() {
  const { id } = useParams({ from: "/dashboard/bidding/$id" });
  return <BidFormPage id={id} />;
}
