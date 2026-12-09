import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate, useParams } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { FeatureLayout } from "@/components/layouts/feature-layout";
import { Button } from "@/components/ui/button";
import { DatePickerSimple } from "@/components/ui/date-picker";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/hooks/use-auth";
import useGetRequest from "@/hooks/use-get-request";
import usePatchRequest from "@/hooks/use-patch-request";
import usePostRequest from "@/hooks/use-post-request";
import { requisitionSchema } from "@/lib/form-schemas";
import { notifyError, notifySuccess } from "@/lib/utils";
import type { Department, Personnel, Requisition, RequisitionPayload } from "@/types";

const UNASSIGNED_APPROVER = "none";

type RequisitionFormInput = z.input<typeof requisitionSchema>;
type RequisitionFormOutput = z.output<typeof requisitionSchema>;

export function RequisitionFormPage({ id }: { id?: string }) {
  const editing = Boolean(id);
  const navigate = useNavigate();
  const { userNumber } = useAuth();
  const { data, isLoading, isError } = useGetRequest<Requisition>(id ? `requisitions/${id}` : "", `requisition-${id}`, {
    id,
    enabled: editing,
    queryKey: "requisition"
  });
  const { data: projectsData } = useGetRequest<Array<{ id: string; name: string }>>("projects", "projects", {
    queryKey: "projects"
  });
  const {
    data: departmentData,
    isLoading: departmentsLoading,
    isError: departmentsError
  } = useGetRequest<Department[]>("departments?per_page=100", "requisition-departments", {
    queryKey: "departments"
  });
  const {
    data: personnelData,
    isLoading: personnelLoading,
    isError: personnelError
  } = useGetRequest<Personnel[]>("personnel?per_page=100", "requisition-personnel-options", {
    queryKey: "personnel"
  });
  const departments = departmentData?.data ?? [];
  const personnel = personnelData?.data ?? [];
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
        approved_by: item.approved_by ?? "",
        department: item.department ?? "",
        required_date: item.required_date ?? "",
        submitted_at: item.submitted_at ?? "",
        approved_at: item.approved_at ?? "",
        notes: item.notes ?? ""
      });
    }
  }, [editing, form, item, userNumber]);

  async function submit(payload: RequisitionFormOutput) {
    const requisitionPayload: RequisitionPayload = {
      ...payload,
      id: editing ? (item?.id ?? id ?? "") : payload.id
    };

    try {
      if (id) await update.mutateAsync(requisitionPayload);
      else await create.mutateAsync(requisitionPayload);
      notifySuccess(`Requisition ${editing ? "updated" : "created"}`);
      form.reset();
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
        <form noValidate onSubmit={form.handleSubmit(submit)} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
                <FormLabel>Tenant ID</FormLabel>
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
                <FormLabel>Project</FormLabel>
                <FormControl>
                  <Select
                    value={field.value || "none"}
                    onValueChange={(value) => field.onChange(value === "none" ? "" : value)}>
                    <SelectTrigger className="w-full">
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
            name="approved_by"
            render={({ field }) => (
              <FormItem className="space-y-1.5">
                <FormLabel>Approved by</FormLabel>
                <FormControl>
                  <Select
                    value={field.value || UNASSIGNED_APPROVER}
                    onValueChange={(value) => field.onChange(value === UNASSIGNED_APPROVER ? "" : value)}>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Choose an approver" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={UNASSIGNED_APPROVER}>Unassigned</SelectItem>
                      {!personnelLoading &&
                        !personnelError &&
                        personnel.map((person) => (
                          <SelectItem key={person.id} value={person.id}>
                            {person.name}
                            {person.job_title ? ` · ${person.job_title}` : ""}
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                </FormControl>
                <FormMessage />
                {personnelLoading && <p className="text-muted-foreground text-xs">Loading personnel...</p>}
                {personnelError && <p className="text-destructive text-xs">Could not load personnel.</p>}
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
                  <Select
                    value={field.value || "none"}
                    onValueChange={(value) => field.onChange(value === "none" ? "" : value)}>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Choose a department" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">No department</SelectItem>
                      {!departmentsLoading &&
                        !departmentsError &&
                        departments.map((department) => (
                          <SelectItem key={department.id} value={department.name}>
                            {department.name}
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                </FormControl>
                <FormMessage />
                {departmentsLoading && <p className="text-muted-foreground text-xs">Loading departments...</p>}
                {departmentsError && <p className="text-destructive text-xs">Could not load departments.</p>}
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="required_date"
            render={({ field }) => (
              <FormItem className="space-y-1.5">
                <FormControl>
                  <DatePickerSimple
                    label="Required date"
                    placeholder="Select required date"
                    value={field.value}
                    onChange={field.onChange}
                    className="w-full"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {editing && (
            <FormField
              control={form.control}
              name="status"
              render={({ field }) => (
                <FormItem className="space-y-1.5">
                  <FormLabel>Status</FormLabel>
                  <FormControl>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger className="w-full">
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
          )}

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
