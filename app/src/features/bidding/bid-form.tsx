import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate, useParams } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { FeatureLayout } from "@/components/layouts/feature-layout";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import useGetRequest from "@/hooks/use-get-request";
import usePatchRequest from "@/hooks/use-patch-request";
import usePostRequest from "@/hooks/use-post-request";
import { bidSchema } from "@/lib/form-schemas";
import { notifyError, notifySuccess } from "@/lib/utils";
import type { Bid, BidPayload } from "@/types";

type BidFormInput = z.input<typeof bidSchema>;
type BidFormOutput = z.output<typeof bidSchema>;

export function BidFormPage({ id }: { id?: string }) {
  const editing = Boolean(id);
  const navigate = useNavigate();
  const { data, isLoading, isError } = useGetRequest<Bid>(id ? `bidding/${id}` : "", `bid-${id}`, {
    id,
    enabled: editing
  });
  const create = usePostRequest({ url: "bidding", queryKey: "bids" });
  const update = usePatchRequest<BidPayload & { number: string }>({ url: `bidding/${id}`, queryKey: "bids" });
  const item = data?.data;

  const form = useForm<BidFormInput, unknown, BidFormOutput>({
    resolver: zodResolver(bidSchema),
    defaultValues: {
      tenant_id: "",
      project_id: "",
      title: "",
      description: "",
      status: "DRAFT",
      published_at: "",
      submission_deadline: "",
      opening_date: "",
      awarded_to: "",
      currency_code: "USD",
      estimated_value: 0,
      documents: [],
      notes: "",
      created_by: ""
    }
  });

  useEffect(() => {
    if (item) {
      form.reset({
        tenant_id: item.tenant_id,
        project_id: item.project_id ?? "",
        title: item.title,
        description: item.description,
        status: item.status,
        published_at: item.published_at ? item.published_at.slice(0, 10) : "",
        submission_deadline: item.submission_deadline ? item.submission_deadline.slice(0, 10) : "",
        opening_date: item.opening_date ? item.opening_date.slice(0, 10) : "",
        awarded_to: item.awarded_to ?? "",
        currency_code: item.currency_code,
        estimated_value: item.estimated_value,
        documents: item.documents ?? [],
        notes: item.notes ?? "",
        created_by: item.created_by
      });
    }
  }, [item, form]);

  async function submit(payload: BidFormOutput) {
    const bidPayload: BidPayload & { number: string } = {
      ...payload,
      id: editing ? (item?.id ?? id ?? "") : "",
      number: payload.number || item?.id || "",
      published_at: payload.published_at || undefined,
      submission_deadline: payload.submission_deadline || undefined,
      opening_date: payload.opening_date || undefined
    };

    try {
      if (id) await update.mutateAsync(bidPayload);
      else await create.mutateAsync(bidPayload);
      notifySuccess(`Bid ${editing ? "updated" : "created"}`);
      await navigate({ to: "/dashboard/bidding" });
    } catch (error) {
      notifyError(error instanceof Error ? error.message : "Bid could not be saved");
    }
  }

  if (editing && isLoading) return <p className="text-muted-foreground text-sm">Loading bid...</p>;
  if (editing && (isError || !item)) return <p className="text-destructive text-sm">Could not load this bid.</p>;

  return (
    <FeatureLayout
      icon="bidding"
      title={editing ? "Edit bid" : "Create bid"}
      description="Bid packages, submissions and awards"
      className="max-w-3xl space-y-5">
      <Form {...form}>
        <form noValidate onSubmit={form.handleSubmit(submit)} className="grid gap-4 sm:grid-cols-2">
          <FormField
            control={form.control}
            name="title"
            render={({ field }) => (
              <FormItem className="space-y-1.5">
                <FormLabel>Title *</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="tenant_id"
            render={({ field }) => (
              <FormItem className="space-y-1.5">
                <FormLabel>Tenant ID *</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="project_id"
            render={({ field }) => (
              <FormItem className="space-y-1.5">
                <FormLabel>Project ID</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="currency_code"
            render={({ field }) => (
              <FormItem className="space-y-1.5">
                <FormLabel>Currency *</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="estimated_value"
            render={({ field }) => (
              <FormItem className="space-y-1.5">
                <FormLabel>Estimated value</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    type="number"
                    min="0"
                    step="0.01"
                    value={field.value ?? 0}
                    onChange={(event) => field.onChange(event.target.valueAsNumber)}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="published_at"
            render={({ field }) => (
              <FormItem className="space-y-1.5">
                <FormLabel>Published date</FormLabel>
                <FormControl>
                  <Input {...field} type="date" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="submission_deadline"
            render={({ field }) => (
              <FormItem className="space-y-1.5">
                <FormLabel>Submission deadline</FormLabel>
                <FormControl>
                  <Input {...field} type="date" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="opening_date"
            render={({ field }) => (
              <FormItem className="space-y-1.5">
                <FormLabel>Opening date</FormLabel>
                <FormControl>
                  <Input {...field} type="date" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="awarded_to"
            render={({ field }) => (
              <FormItem className="space-y-1.5">
                <FormLabel>Awarded to supplier ID</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="created_by"
            render={({ field }) => (
              <FormItem className="space-y-1.5">
                <FormLabel>Created by *</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="status"
            render={({ field }) => (
              <FormItem className="space-y-1.5">
                <FormLabel>Status</FormLabel>
                <FormControl>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger>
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
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="description"
            render={({ field }) => (
              <FormItem className="space-y-1.5 sm:col-span-2">
                <FormLabel>Description</FormLabel>
                <FormControl>
                  <Textarea {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="notes"
            render={({ field }) => (
              <FormItem className="space-y-1.5 sm:col-span-2">
                <FormLabel>Notes</FormLabel>
                <FormControl>
                  <Textarea {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <div className="flex gap-2 sm:col-span-2">
            <Button type="submit" disabled={create.isPending || update.isPending}>
              {editing ? "Save changes" : "Create bid"}
            </Button>
            <Button type="button" variant="outline" onClick={() => void navigate({ to: "/dashboard/bidding" })}>
              Cancel
            </Button>
          </div>
        </form>
      </Form>
    </FeatureLayout>
  );
}

export function BidEditPage() {
  const { id } = useParams({ from: "/dashboard/bidding/$id" });
  return <BidFormPage id={id} />;
}
