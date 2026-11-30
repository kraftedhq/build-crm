import type { SubmitEvent } from "react";
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate, useParams } from "@tanstack/react-router";
import { Columns3, List, Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { WorkActivitiesBoard } from "@/features/work-activities/work-activities-board";
import useGetRequest from "@/hooks/use-get-request";
import usePatchRequest from "@/hooks/use-patch-request";
import usePostRequest from "@/hooks/use-post-request";
import { notifyError, notifySuccess } from "@/lib/utils";
import { deleteApi } from "@/services/api-service";
import type { Customer, Personnel, WorkActivity, WorkActivityPayload, WorkActivityStage } from "@/types";

const stages: Array<{ value: WorkActivityStage; label: string }> = [
  { value: "PLANNED", label: "Planned" },
  { value: "IN_PROGRESS", label: "In progress" },
  { value: "DONE", label: "Done" },
  { value: "ON_HOLD", label: "On hold" }
];

const stageLabel = Object.fromEntries(stages.map(({ value, label }) => [value, label])) as Record<
  WorkActivityStage,
  string
>;

export function WorkActivitiesPage() {
  const [view, setView] = useState<"board" | "list">("board");
  const { data, isLoading, isError } = useGetRequest<WorkActivity[]>("work-activities", "work-activities");
  const queryClient = useQueryClient();
  const deleteActivity = useMutation({
    mutationFn: (number: string) => deleteApi(`work-activities/${number}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["work-activities"] })
  });
  const activities = data?.data ?? [];

  async function removeActivity(activity: WorkActivity) {
    if (!window.confirm(`Delete work activity "${activity.title}"?`)) return;
    try {
      await deleteActivity.mutateAsync(activity.number);
      notifySuccess("Work activity deleted");
    } catch {
      notifyError("Work activity could not be deleted");
    }
  }

  return (
    <section className="space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold">Work Activities</h1>
          <p className="text-muted-foreground mt-1 text-sm">Move project work through each stage.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-md border p-0.5" aria-label="Work activity view">
            <Button size="sm" variant={view === "board" ? "secondary" : "ghost"} onClick={() => setView("board")}>
              <Columns3 aria-hidden="true" />
              Board
            </Button>
            <Button size="sm" variant={view === "list" ? "secondary" : "ghost"} onClick={() => setView("list")}>
              <List aria-hidden="true" />
              List
            </Button>
          </div>
          <Button asChild>
            <Link to="/dashboard/work-activities/create-new">
              <Plus aria-hidden="true" />
              Create activity
            </Link>
          </Button>
        </div>
      </header>
      {view === "board" ? (
        <WorkActivitiesBoard />
      ) : (
        <>
          <div className="bg-background overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Activity</TableHead>
                  <TableHead>Schedule</TableHead>
                  <TableHead>Stage</TableHead>
                  <TableHead>Assigned person</TableHead>
                  <TableHead>Estimate</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading && (
                  <TableRow>
                    <TableCell colSpan={6} className="text-muted-foreground h-24 text-center">
                      Loading work activities...
                    </TableCell>
                  </TableRow>
                )}
                {isError && (
                  <TableRow>
                    <TableCell colSpan={6} className="text-destructive h-24 text-center">
                      Could not load work activities.
                    </TableCell>
                  </TableRow>
                )}
                {!isLoading && !isError && activities.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={6} className="text-muted-foreground h-24 text-center">
                      No work activities. Create an activity to assign people, tools, and estimates.
                    </TableCell>
                  </TableRow>
                )}
                {!isError &&
                  activities.map((activity) => (
                    <TableRow key={activity.number}>
                      <TableCell className="font-medium">{activity.title}</TableCell>
                      <TableCell>
                        {activity.start_date?.slice(0, 10) || "—"} –{" "}
                        {activity.estimated_completion_date?.slice(0, 10) || "—"}
                      </TableCell>
                      <TableCell>{stageLabel[activity.stage] || activity.stage}</TableCell>
                      <TableCell>{activity.assigned_person_name || activity.assigned_person}</TableCell>
                      <TableCell>
                        {new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" }).format(
                          activity.estimate || 0
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex justify-end gap-1">
                          <Button asChild size="icon-sm" variant="ghost" aria-label={`Edit ${activity.title}`}>
                            <Link to="/dashboard/work-activities/edit/$number" params={{ number: activity.number }}>
                              <Pencil aria-hidden="true" />
                            </Link>
                          </Button>
                          <Button
                            size="icon-sm"
                            variant="ghost"
                            aria-label={`Delete ${activity.title}`}
                            disabled={deleteActivity.isPending}
                            onClick={() => removeActivity(activity)}>
                            <Trash2 aria-hidden="true" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
              </TableBody>
            </Table>
          </div>
          <p className="text-muted-foreground text-sm">{data?.total ?? activities.length} activities</p>
        </>
      )}
    </section>
  );
}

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
    enabled: editing
  });
  const {
    data: customerData,
    isLoading: customersLoading,
    isError: customersError
  } = useGetRequest<Customer[]>("customers?page=1&limit=100", "customers");
  const {
    data: personnelData,
    isLoading: personnelLoading,
    isError: personnelError
  } = useGetRequest<Personnel[]>("personnel", "personnel");
  const createActivity = usePostRequest({ url: "work-activities", queryKey: "work-activities" });
  const updateActivity = usePatchRequest<WorkActivityPayload>({
    url: `work-activities/${number}`,
    queryKey: "work-activities"
  });
  const activity = activityData?.data;

  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const payload: WorkActivityPayload = {
      title: String(formData.get("title") ?? "").trim(),
      stage: stages.find(({ value }) => value === formData.get("stage"))?.value ?? "PLANNED",
      customer_number: String(formData.get("customer_number") ?? ""),
      address: String(formData.get("address") ?? "").trim(),
      description: String(formData.get("description") ?? "").trim(),
      assigned_person: String(formData.get("assigned_person") ?? ""),
      estimate: Number(formData.get("estimate") || 0),
      notes: String(formData.get("notes") ?? "").trim(),
      people_involved: String(formData.get("people_involved") ?? "").trim(),
      tools_needed: String(formData.get("tools_needed") ?? "").trim(),
      in_charge: String(formData.get("in_charge") ?? ""),
      start_date: String(formData.get("start_date") ?? ""),
      estimated_completion_date: String(formData.get("estimated_completion_date") ?? "")
    };
    if (payload.estimated_completion_date < payload.start_date) {
      notifyError("Estimated completion date cannot be before start date");
      return;
    }
    void saveActivity(payload);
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
      await navigate({ to: "/dashboard/work-activities" });
    } catch (error) {
      notifyError(error instanceof Error ? error.message : "Work activity could not be saved");
    }
  }

  if (editing && activityLoading) return <p className="text-muted-foreground text-sm">Loading work activity...</p>;
  if (editing && (activityError || !activity))
    return <p className="text-destructive text-sm">Could not load this work activity.</p>;
  if (customersLoading || personnelLoading)
    return <p className="text-muted-foreground text-sm">Loading customers and personnel...</p>;

  const lookupsError = customersError || personnelError;
  const activePersonnel = (personnelData?.data ?? []).filter((person) => person.status === "ACTIVE");
  const saving = createActivity.isPending || updateActivity.isPending;
  return (
    <section className="max-w-4xl space-y-5">
      <header>
        <h1 className="text-xl font-semibold">{editing ? "Edit work activity" : "Create work activity"}</h1>
      </header>
      {lookupsError && <p className="text-destructive text-sm">Customers or personnel could not be loaded.</p>}
      <form key={number ?? "new-work-activity"} className="grid gap-4 sm:grid-cols-2" onSubmit={submit}>
        <div className="space-y-1.5">
          <Label htmlFor="title">
            Activity <span className="text-destructive">*</span>
          </Label>
          <Input id="title" name="title" required maxLength={255} defaultValue={activity?.title ?? ""} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="stage">Stage</Label>
          <Select name="stage" defaultValue={activity?.stage ?? "PLANNED"}>
            <SelectTrigger id="stage" className="w-full">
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
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="start_date">
            Start date <span className="text-destructive">*</span>
          </Label>
          <Input
            id="start_date"
            name="start_date"
            type="date"
            required
            defaultValue={activity?.start_date?.slice(0, 10) ?? ""}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="estimated_completion_date">
            Estimated completion <span className="text-destructive">*</span>
          </Label>
          <Input
            id="estimated_completion_date"
            name="estimated_completion_date"
            type="date"
            required
            min={activity?.start_date?.slice(0, 10)}
            defaultValue={activity?.estimated_completion_date?.slice(0, 10) ?? ""}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="customer_number">Customer</Label>
          <Select name="customer_number" defaultValue={activity?.customer_number || undefined}>
            <SelectTrigger id="customer_number" className="w-full">
              <SelectValue placeholder="Select customer" />
            </SelectTrigger>
            <SelectContent>
              {(customerData?.data ?? []).map((customer) => (
                <SelectItem key={customer.number} value={customer.number}>
                  {customer.name || `${customer.first_name} ${customer.other_name}`.trim()}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="assigned_person">
            Assigned person <span className="text-destructive">*</span>
          </Label>
          <Select name="assigned_person" required defaultValue={activity?.assigned_person}>
            <SelectTrigger id="assigned_person" className="w-full">
              <SelectValue placeholder="Select person" />
            </SelectTrigger>
            <SelectContent>
              {activePersonnel.map((person) => (
                <SelectItem key={person.number} value={person.number}>
                  {person.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="in_charge">
            In charge <span className="text-destructive">*</span>
          </Label>
          <Select name="in_charge" required defaultValue={activity?.in_charge}>
            <SelectTrigger id="in_charge" className="w-full">
              <SelectValue placeholder="Select person" />
            </SelectTrigger>
            <SelectContent>
              {activePersonnel.map((person) => (
                <SelectItem key={person.number} value={person.number}>
                  {person.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="estimate">Estimate (£)</Label>
          <Input
            id="estimate"
            name="estimate"
            type="number"
            min="0"
            step="0.01"
            defaultValue={activity?.estimate ?? 0}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="address">Address</Label>
          <Input id="address" name="address" defaultValue={activity?.address ?? ""} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="people_involved">People involved</Label>
          <Input id="people_involved" name="people_involved" defaultValue={activity?.people_involved ?? ""} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="tools_needed">Tools needed</Label>
          <textarea
            id="tools_needed"
            name="tools_needed"
            className="border-input bg-background min-h-24 w-full rounded-md border px-3 py-2 text-sm"
            defaultValue={activity?.tools_needed ?? ""}
          />
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="description">Description</Label>
          <textarea
            id="description"
            name="description"
            className="border-input bg-background min-h-24 w-full rounded-md border px-3 py-2 text-sm"
            defaultValue={activity?.description ?? ""}
          />
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="notes">Notes</Label>
          <textarea
            id="notes"
            name="notes"
            className="border-input bg-background min-h-24 w-full rounded-md border px-3 py-2 text-sm"
            defaultValue={activity?.notes ?? ""}
          />
        </div>
        <div className="flex gap-2 sm:col-span-2">
          <Button type="submit" disabled={Boolean(lookupsError) || saving}>
            {editing ? "Save changes" : "Create activity"}
          </Button>
          <Button type="button" variant="outline" onClick={() => navigate({ to: "/dashboard/work-activities" })}>
            Cancel
          </Button>
        </div>
      </form>
    </section>
  );
}

export function WorkActivityEditPage() {
  const { number } = useParams({ from: "/dashboard/work-activities/edit/$number" });
  return <WorkActivityFormPage number={number} />;
}
