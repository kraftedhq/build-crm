import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate, useParams } from "@tanstack/react-router";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { FeatureLayout } from "@/components/layouts/feature-layout";
import { Button } from "@/components/ui/button";
import { DatePickerSimple } from "@/components/ui/date-picker";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RemoteSearchSelect } from "@/components/ui/remote-search-select";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import useGetRequest from "@/hooks/use-get-request";
import usePatchRequest from "@/hooks/use-patch-request";
import usePostRequest from "@/hooks/use-post-request";
import { projectSchema } from "@/lib/form-schemas";
import { notifyError, notifySuccess } from "@/lib/utils";
import type { Customer, Project, ProjectPayload } from "@/types";

type ProjectFormInput = z.input<typeof projectSchema>;
type ProjectFormOutput = z.output<typeof projectSchema>;

const PROJECT_STATUSES = [
  ["PLANNED", "Planned"],
  ["IN_PROGRESS", "In progress"],
  ["ON_HOLD", "On hold"],
  ["COMPLETED", "Completed"],
  ["CANCELLED", "Cancelled"]
] as const;

export function ProjectFormPage({ id }: { id?: string }) {
  const editing = Boolean(id);
  const navigate = useNavigate();
  const { data, isLoading, isError } = useGetRequest<Project>(id ? `projects/${id}` : "", `project-${id}`, {
    id,
    enabled: editing,
    queryKey: "project"
  });
  const create = usePostRequest({ url: "projects", queryKey: "projects" });
  const update = usePatchRequest<ProjectPayload>({ url: `projects/${id}`, queryKey: "projects" });
  const form = useForm<ProjectFormInput, unknown, ProjectFormOutput>({
    resolver: zodResolver(projectSchema),
    defaultValues: {
      customer_id: "",
      name: "",
      description: "",
      address: "",
      start_date: "",
      end_date: "",
      budget: 0,
      status: "PLANNED"
    }
  });
  const selectedCustomerId = useWatch({ control: form.control, name: "customer_id" });
  const selectedCustomerQuery = useGetRequest<Customer>(
    selectedCustomerId ? `customers/${selectedCustomerId}` : "",
    `customer-${selectedCustomerId}`,
    { id: selectedCustomerId, enabled: Boolean(selectedCustomerId), queryKey: "customer" }
  );

  useEffect(() => {
    const project = data?.data;
    if (!project) return;
    form.reset({
      customer_id: project.customer_id ?? "",
      name: project.name,
      description: project.description ?? "",
      address: project.address ?? "",
      start_date: project.start_date?.slice(0, 10) ?? "",
      end_date: project.end_date?.slice(0, 10) ?? "",
      budget: project.budget ?? 0,
      status: project.status
    });
  }, [data, form]);

  async function submit(payload: ProjectFormOutput) {
    const projectPayload: ProjectPayload = { ...payload, customer_id: payload.customer_id || undefined };
    try {
      if (id) await update.mutateAsync(projectPayload);
      else await create.mutateAsync(projectPayload);
      notifySuccess(`Project ${editing ? "updated" : "created"}`);

      form.reset();
    } catch (error) {
      notifyError(error instanceof Error ? error.message : "Project could not be saved");
    }
  }

  if (editing && isLoading) return <p className="text-muted-foreground text-sm">Loading project...</p>;
  if (editing && (isError || !data?.data))
    return <p className="text-destructive text-sm">Could not load this project.</p>;

  return (
    <FeatureLayout
      icon="projects"
      title={editing ? "Edit project" : "Create project"}
      description="Project schedule, customer and budget"
      className="max-w-3xl space-y-5">
      <Form {...form}>
        <form noValidate onSubmit={form.handleSubmit(submit)} className="grid gap-4 sm:grid-cols-2">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem className="space-y-1.5">
                <FormLabel>Project name *</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="customer_id"
            render={({ field }) => (
              <FormItem className="space-y-1.5">
                <Label htmlFor="project-customer">Customer</Label>
                <div className="flex items-center gap-2">
                  <div className="min-w-0 flex-1">
                    <RemoteSearchSelect
                      id="project-customer"
                      endpoint="customers"
                      queryKey="customers"
                      optionLabelKey="first_name"
                      getOptionLabel={(option) => {
                        const name = [option.first_name, option.other_name].filter(Boolean).join(" ");
                        const email = String(option.email_address ?? "");
                        return email ? `${name} · ${email}` : name;
                      }}
                      value={field.value}
                      selectedOption={
                        selectedCustomerQuery.data?.data && {
                          id: selectedCustomerQuery.data.data.id,
                          label: [
                            selectedCustomerQuery.data.data.first_name,
                            selectedCustomerQuery.data.data.other_name
                          ]
                            .filter(Boolean)
                            .join(" ")
                        }
                      }
                      placeholder={
                        selectedCustomerQuery.isLoading ? "Loading customer..." : "Search customers by name or email"
                      }
                      onValueChange={field.onChange}
                    />
                  </div>
                </div>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="address"
            render={({ field }) => (
              <FormItem className="space-y-1.5 sm:col-span-2">
                <FormLabel>Site address</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="start_date"
            render={({ field }) => (
              <FormItem className="space-y-1.5">
                <FormControl>
                  <DatePickerSimple
                    label="Start date"
                    placeholder="Select start date"
                    value={field.value}
                    onChange={field.onChange}
                    className="w-full"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="end_date"
            render={({ field }) => (
              <FormItem className="space-y-1.5">
                <FormControl>
                  <DatePickerSimple
                    label="End date"
                    placeholder="Select end date"
                    value={field.value}
                    onChange={field.onChange}
                    className="w-full"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="budget"
            render={({ field }) => (
              <FormItem className="space-y-1.5">
                <FormLabel>Budget</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    type="number"
                    min="0"
                    step="0.01"
                    onChange={(event) => field.onChange(Number(event.target.value))}
                  />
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
          {editing && (
            <FormField
              control={form.control}
              name="status"
              render={({ field }) => (
                <FormItem className="space-y-1.5">
                  <FormLabel>Status</FormLabel>
                  <FormControl>
                    <Select onValueChange={field.onChange} value={field.value} disabled={form.formState.isSubmitting}>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select project status" />
                      </SelectTrigger>
                      <SelectContent>
                        {PROJECT_STATUSES.map(([value, label]) => (
                          <SelectItem key={value} value={value}>
                            {label}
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
          <div className="flex gap-2 sm:col-span-2">
            <Button type="submit" disabled={form.formState.isSubmitting || create.isPending || update.isPending}>
              {editing ? "Save changes" : "Create project"}
            </Button>
            <Button type="button" variant="outline" onClick={() => void navigate({ to: "/dashboard/projects" })}>
              Cancel
            </Button>
          </div>
        </form>
      </Form>
    </FeatureLayout>
  );
}

export function ProjectEditPage() {
  const { id } = useParams({ from: "/dashboard/projects/edit/$id" });
  return <ProjectFormPage id={id} />;
}
