import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { useNavigate, useParams } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { DatePickerSimple } from "@/components/ui/date-picker";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import useGetRequest from "@/hooks/use-get-request";
import usePatchRequest from "@/hooks/use-patch-request";
import usePostRequest from "@/hooks/use-post-request";
import { getCurrencySymbol, notifyError, notifySuccess } from "@/lib/utils";
import type { Personnel, Project, WorkActivity, WorkActivityPayload, WorkActivityStage } from "@/types";

const stages: Array<{ value: WorkActivityStage; label: string }> = [
  { value: "PLANNED", label: "PLANNED" },
  { value: "IN_PROGRESS", label: "IN PROGRESS" },
  { value: "DONE", label: "DONE" },
  { value: "ON_HOLD", label: "ON HOLD" }
];

const noProject = "__no_project__";

const workActivitySchema = z
  .object({
    title: z.string().trim().min(1, "Activity title is required.").max(255, "Use 255 characters or fewer."),
    stage: z.enum(["PLANNED", "IN_PROGRESS", "DONE", "ON_HOLD"]),
    start_date: z.string().min(1, "Start date is required."),
    estimated_completion_date: z.string().min(1, "Estimated completion date is required."),
    project_id: z.string().transform((value) => (value === noProject ? undefined : value)),
    assigned_person: z.string().min(1, "Assigned person is required."),
    in_charge: z.string().min(1, "Person in charge is required."),
    estimate: z
      .string()
      .transform((value) => Number(value || 0))
      .pipe(z.number().min(0, "Estimate cannot be negative.")),
    address: z.string().trim(),
    people_involved: z.string().trim(),
    tools_needed: z.string().trim(),
    description: z.string().trim(),
    notes: z.string().trim()
  })
  .refine((values) => values.estimated_completion_date >= values.start_date, {
    message: "Estimated completion date cannot be before start date.",
    path: ["estimated_completion_date"]
  });

type WorkActivityFormInput = z.input<typeof workActivitySchema>;
type WorkActivityFormOutput = z.output<typeof workActivitySchema>;

export function WorkActivityFormPage({ number }: { number?: string }) {
  const editing = Boolean(number);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const {
    data: activityData,
    isLoading: activityLoading,
    isError: activityError
  } = useGetRequest<WorkActivity>(number ? `work-activities/${number}` : "", `work-activity-${number}`, {
    number,
    enabled: editing,
    queryKey: "work_activity"
  });
  const {
    data: personnelData,
    isLoading: personnelLoading,
    isError: personnelError
  } = useGetRequest<Personnel[]>("personnel?per_page=100", "work-activity-personnel-options", {
    queryKey: "personnel"
  });
  const {
    data: projectsData,
    isLoading: projectsLoading,
    isError: projectsError
  } = useGetRequest<Project[]>("projects", "projects", { queryKey: "projects" });
  const createActivity = usePostRequest({ url: "work-activities", queryKey: "work-activities" });
  const updateActivity = usePatchRequest<WorkActivityPayload>({
    url: `work-activities/${number}`,
    queryKey: "work-activities"
  });
  const activity = activityData?.data;

  const form = useForm<WorkActivityFormInput, unknown, WorkActivityFormOutput>({
    resolver: zodResolver(workActivitySchema),
    defaultValues: {
      title: "",
      stage: "PLANNED",
      start_date: "",
      estimated_completion_date: "",
      project_id: noProject,
      assigned_person: "",
      in_charge: "",
      estimate: "0",
      address: "",
      people_involved: "",
      tools_needed: "",
      description: "",
      notes: ""
    }
  });

  useEffect(() => {
    if (activity) {
      form.reset({
        title: activity.title ?? "",
        stage: activity.stage,
        start_date: activity.start_date?.slice(0, 10) ?? "",
        estimated_completion_date: activity.estimated_completion_date?.slice(0, 10) ?? "",
        project_id: activity.project_id || noProject,
        assigned_person: activity.assigned_person ?? "",
        in_charge: activity.in_charge ?? "",
        estimate: String(activity.estimate ?? 0),
        address: activity.address ?? "",
        people_involved: activity.people_involved ?? "",
        tools_needed: activity.tools_needed ?? "",
        description: activity.description ?? "",
        notes: activity.notes ?? ""
      });
    }
  }, [activity, form]);

  async function submit(values: WorkActivityFormOutput) {
    const payload: WorkActivityPayload = {
      ...values,
      position: activity?.position ?? 0,
      customer_number: ""
    };
    await saveActivity(payload);
  }

  async function saveActivity(payload: WorkActivityPayload) {
    try {
      if (number) {
        await updateActivity.mutateAsync(payload);
        await queryClient.invalidateQueries({ queryKey: [`work-activity-${number}`] });
        notifySuccess("Work activity updated");
      } else {
        await createActivity.mutateAsync(payload);
        notifySuccess("Work activity created");
      }
      form.reset();
    } catch (error) {
      notifyError(error instanceof Error ? error.message : "Work activity could not be saved");
    }
  }

  if (editing && activityLoading) return <p className="text-muted-foreground text-sm">Loading work activity...</p>;
  if (editing && (activityError || !activity))
    return <p className="text-destructive text-sm">Could not load this work activity.</p>;
  if (personnelLoading || projectsLoading)
    return <p className="text-muted-foreground text-sm">Loading work activity details...</p>;

  const lookupsError = personnelError || projectsError;
  const personnel = personnelData?.data ?? [];
  const saving = createActivity.isPending || updateActivity.isPending;

  return (
    <section className="max-w-4xl space-y-5">
      <header>
        <h1 className="text-xl font-semibold">{editing ? "Edit work activity" : "Create work activity"}</h1>
      </header>
      {lookupsError && (
        <p className="text-destructive text-sm">One or more work activity lookups could not be loaded.</p>
      )}
      <Form {...form}>
        <form
          key={number ?? "new-work-activity"}
          noValidate
          className="grid gap-4 sm:grid-cols-2"
          onSubmit={form.handleSubmit(submit)}>
          <FormField
            control={form.control}
            name="title"
            render={({ field }) => (
              <FormItem className="space-y-1.5">
                <FormLabel>Activity *</FormLabel>
                <FormControl>
                  <Input {...field} maxLength={255} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="stage"
            render={({ field }) => (
              <FormItem className="space-y-1.5">
                <FormLabel>Stage</FormLabel>
                <FormControl>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {stages.map((stage) => (
                        <SelectItem key={stage.value} value={stage.value}>
                          {stage.label}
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
            name="start_date"
            render={({ field }) => (
              <FormItem className="space-y-1.5">
                <FormLabel>Start date *</FormLabel>
                <FormControl>
                  <DatePickerSimple className="w-full" label="" value={field.value} onChange={field.onChange} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="estimated_completion_date"
            render={({ field }) => (
              <FormItem className="space-y-1.5">
                <FormLabel>Estimated completion *</FormLabel>
                <FormControl>
                  <DatePickerSimple className="w-full" label="" value={field.value} onChange={field.onChange} />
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
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select project" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={noProject}>No project specified</SelectItem>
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
          {(["assigned_person", "in_charge"] as const).map((name) => (
            <FormField
              key={name}
              control={form.control}
              name={name}
              render={({ field }) => (
                <FormItem className="space-y-1.5">
                  <FormLabel>{name === "assigned_person" ? "Assigned person *" : "In charge *"}</FormLabel>
                  <FormControl>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select person" />
                      </SelectTrigger>
                      <SelectContent>
                        {personnel.map((person) => (
                          <SelectItem key={person.id} value={person.id}>
                            {person.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          ))}
          <FormField
            control={form.control}
            name="estimate"
            render={({ field }) => (
              <FormItem className="space-y-1.5">
                <FormLabel>Estimate ({getCurrencySymbol()})</FormLabel>
                <FormControl>
                  <Input {...field} type="number" min="0" step="0.01" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="address"
            render={({ field }) => (
              <FormItem className="space-y-1.5">
                <FormLabel>Address</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="people_involved"
            render={({ field }) => (
              <FormItem className="space-y-1.5">
                <FormLabel>People involved</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="tools_needed"
            render={({ field }) => (
              <FormItem className="space-y-1.5 sm:col-span-2">
                <FormLabel>Tools needed</FormLabel>
                <FormControl>
                  <Textarea {...field} />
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
            <Button type="submit" disabled={Boolean(lookupsError) || saving}>
              {editing ? "Save changes" : "Create activity"}
            </Button>
            <Button type="button" variant="outline" onClick={() => navigate({ to: "/dashboard/work-activities" })}>
              Cancel
            </Button>
          </div>
        </form>
      </Form>
    </section>
  );
}

export function WorkActivityEditPage() {
  const { id } = useParams({ strict: false });
  return <WorkActivityFormPage number={typeof id === "string" ? id : undefined} />;
}
