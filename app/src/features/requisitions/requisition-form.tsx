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
import { requisitionSchema } from "@/lib/form-schemas";
import { notifyError, notifySuccess } from "@/lib/utils";
import type { Requisition, RequisitionPayload } from "@/types";

type RequisitionFormInput = z.input<typeof requisitionSchema>;
type RequisitionFormOutput = z.output<typeof requisitionSchema>;

export function RequisitionFormPage({ id }: { id?: string }) {
  const editing = Boolean(id);
  const navigate = useNavigate();
  const { data, isLoading, isError } = useGetRequest<Requisition>(id ? `requisitions/${id}` : "", `requisition-${id}`, {
    id,
    enabled: editing,
    queryKey: "requisition"
  });
  const { data: projectsData } = useGetRequest<Array<{ id: string; name: string }>>("projects", "projects", {
    queryKey: "projects"
  });
  const create = usePostRequest({ url: "requisitions", queryKey: "requisitions" });
  const update = usePatchRequest<RequisitionPayload>({ url: `requisitions/${id}`, queryKey: "requisitions" });
  const item = data?.data;

  const form = useForm<RequisitionFormInput, unknown, RequisitionFormOutput>({
    resolver: zodResolver(requisitionSchema),
    defaultValues: {
      id: "",
      tenant_id: "",
      project_id: "",
      title: "",
      description: "",
      status: "DRAFT",
      requested_by: "",
      approved_by: "",
      department: "",
      required_date: "",
      submitted_at: "",
      approved_at: "",
      notes: ""
    }
  });

  useEffect(() => {
    if (item) {
      form.reset({
        id: item.id,
        tenant_id: item.tenant_id,
        project_id: item.project_id ?? "",
        title: item.title,
        description: item.description,
        status: item.status,
        requested_by: item.requested_by,
        approved_by: item.approved_by ?? "",
        department: item.department ?? "",
        required_date: item.required_date ?? "",
        submitted_at: item.submitted_at ?? "",
        approved_at: item.approved_at ?? "",
        notes: item.notes ?? ""
      });
    }
  }, [item, form]);

  async function submit(payload: RequisitionFormOutput) {
    const requisitionPayload: RequisitionPayload = {
      ...payload,
      id: editing ? (item?.id ?? id ?? "") : payload.id
    };

    try {
      if (id) await update.mutateAsync(requisitionPayload);
      else await create.mutateAsync(requisitionPayload);
      notifySuccess(`Requisition ${editing ? "updated" : "created"}`);
      await navigate({ to: "/dashboard/requisitions" });
    } catch (error) {
      notifyError(error instanceof Error ? error.message : "Requisition could not be saved");
    }
  }

  if (editing && isLoading) return <p className="text-muted-foreground text-sm">Loading requisition...</p>;
  if (editing && (isError || !item))
    return <p className="text-destructive text-sm">Could not load this requisition.</p>;

  return (
    <FeatureLayout
      icon="requisitions"
      title={editing ? "Edit requisition" : "Create requisition"}
      description="Request materials, services and approvals"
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
                  <Select
                    value={field.value || "none"}
                    onValueChange={(value) => field.onChange(value === "none" ? "" : value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Choose a project" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">No project</SelectItem>
                      {(projectsData?.data ?? []).map((project) => (
                        <SelectItem key={project.id} value={project.id}>
                          {project.name}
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
            name="requested_by"
            render={({ field }) => (
              <FormItem className="space-y-1.5">
                <FormLabel>Requested by *</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="approved_by"
            render={({ field }) => (
              <FormItem className="space-y-1.5">
                <FormLabel>Approved by</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="department"
            render={({ field }) => (
              <FormItem className="space-y-1.5">
                <FormLabel>Department</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="required_date"
            render={({ field }) => (
              <FormItem className="space-y-1.5">
                <FormLabel>Required date</FormLabel>
                <FormControl>
                  <Input {...field} type="date" />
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
                      {["DRAFT", "PENDING", "APPROVED", "REJECTED", "CANCELLED", "COMPLETED"].map((status) => (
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
              {editing ? "Save changes" : "Create requisition"}
            </Button>
            <Button type="button" variant="outline" onClick={() => void navigate({ to: "/dashboard/requisitions" })}>
              Cancel
            </Button>
          </div>
        </form>
      </Form>
    </FeatureLayout>
  );
}

export function RequisitionEditPage() {
  const { id } = useParams({ from: "/dashboard/requisitions/$id" });
  return <RequisitionFormPage id={id} />;
}
