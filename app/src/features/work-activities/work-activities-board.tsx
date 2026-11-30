import { type SubmitEvent, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { addDays, format } from "date-fns";
import { Bookmark, CalendarDays, Check, GripVertical, Plus, UserRound } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import useGetRequest from "@/hooks/use-get-request";
import { notifyError, notifySuccess } from "@/lib/utils";
import { patchApi, postApi, toApiError } from "@/services/api-service";
import type { Personnel, WorkActivity, WorkActivityColumn } from "@/types";

const columnDragType = "application/x-work-activity-column";

export function WorkActivitiesBoard() {
  const [title, setTitle] = useState("");
  const [assignedPerson, setAssignedPerson] = useState("");
  const queryClient = useQueryClient();
  const { data, isLoading, isError } = useGetRequest<WorkActivityColumn[]>(
    "work-activities/board",
    "work-activities-board"
  );
  const columns = data?.data ?? [];
  const { data: personnelData, isLoading: personnelLoading } = useGetRequest<Personnel[]>("personnel", "personnel");
  const activePersonnel = (personnelData?.data ?? []).filter((person) => person.status === "ACTIVE");
  const selectedAssignee = activePersonnel.find((person) => person.number === assignedPerson) ?? activePersonnel[0];
  const refreshBoard = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["work-activities-board"] }),
      queryClient.invalidateQueries({ queryKey: ["work-activities"] })
    ]);
  };
  const moveActivity = useMutation({
    mutationFn: (payload: { number: string; stage: string; position: number }) =>
      patchApi(`work-activities/board/${payload.number}/move`, { stage: payload.stage, position: payload.position }),
    onSuccess: refreshBoard,
    onError: () => notifyError("Activity could not be moved")
  });
  const reorderColumns = useMutation({
    mutationFn: (columnNumbers: string[]) =>
      patchApi("work-activities/board/columns/reorder", { column_numbers: columnNumbers }),
    onSuccess: refreshBoard,
    onError: () => notifyError("Board columns could not be reordered")
  });
  const createActivity = useMutation({
    mutationFn: (payload: { title: string; assigned_person: string; stage: string }) =>
      postApi("work-activities", {
        ...payload,
        in_charge: payload.assigned_person,
        estimate: 0,
        customer_number: "",
        address: "",
        description: "",
        notes: "",
        people_involved: "",
        tools_needed: "",
        start_date: format(new Date(), "yyyy-MM-dd"),
        estimated_completion_date: format(addDays(new Date(), 1), "yyyy-MM-dd")
      }),
    onSuccess: async () => {
      await refreshBoard();
      notifySuccess("Activity added to board");
      setTitle("");
    },
    onError: (error) => notifyError("Activity could not be added", toApiError(error).message)
  });

  function addActivity(stage: string, value = title) {
    const assignee = assignedPerson || activePersonnel[0]?.number;
    const activityTitle = value.trim();
    if (createActivity.isPending || !stage || !assignee || !activityTitle) return;
    createActivity.mutate({ title: activityTitle, assigned_person: assignee, stage });
  }

  function submitActivity(event: SubmitEvent<HTMLFormElement>, stage: string) {
    event.preventDefault();
    addActivity(stage);
  }

  function dropActivity(event: React.DragEvent, targetColumn: WorkActivityColumn, before?: WorkActivity) {
    event.preventDefault();
    event.stopPropagation();
    const number = event.dataTransfer.getData("text/plain");
    if (!number || number === before?.number) return;

    const sourceColumn = columns.find((column) => column.activities.some((activity) => activity.number === number));
    if (!sourceColumn) return;
    const targetActivities = targetColumn.activities.filter((activity) => activity.number !== number);
    const position = before
      ? targetActivities.findIndex((activity) => activity.number === before.number)
      : targetActivities.length;
    void moveActivity.mutate({ number, stage: targetColumn.stage, position: Math.max(position, 0) });
  }

  function dropColumn(event: React.DragEvent, targetColumn: WorkActivityColumn) {
    event.preventDefault();
    if (!event.dataTransfer.types.includes(columnDragType)) {
      dropActivity(event, targetColumn);
      return;
    }
    const number = event.dataTransfer.getData(columnDragType);
    const reordered = [...columns];
    const from = reordered.findIndex((column) => column.number === number);
    const to = reordered.findIndex((column) => column.number === targetColumn.number);
    if (from < 0 || to < 0 || from === to) return;
    const [column] = reordered.splice(from, 1);
    reordered.splice(to, 0, column);
    void reorderColumns.mutate(reordered.map((item) => item.number));
  }

  if (isLoading) return <p className="text-muted-foreground py-10 text-center text-sm">Loading board...</p>;
  if (isError)
    return <p className="text-destructive py-10 text-center text-sm">Could not load the work activities board.</p>;

  const isDoneStage = (stage: string) => /done|complete/i.test(stage);

  return (
    <div className="space-y-4">
      <div className="-mx-1 overflow-x-auto px-1 pb-3">
        <div className="flex min-h-104 items-start gap-2">
          {columns.map((column) => (
            <section
              key={column.number}
              className="bg-muted/60 w-[min(18rem,85vw)] shrink-0 rounded-md p-1"
              aria-label={`${column.name} column`}
              onDragOver={(event) => event.preventDefault()}
              onDrop={(event) => dropColumn(event, column)}>
              <header
                className="group flex h-9 items-center justify-between gap-2 px-2"
                draggable
                onDragStart={(event) => {
                  event.stopPropagation();
                  event.dataTransfer.setData(columnDragType, column.number);
                  event.dataTransfer.effectAllowed = "move";
                }}>
                <div className="flex min-w-0 items-center gap-1.5">
                  <GripVertical
                    className="text-muted-foreground size-3.5 shrink-0 cursor-grab opacity-0 transition-opacity group-hover:opacity-100"
                    aria-label="Drag to reorder column"
                  />
                  <h2 className="text-muted-foreground truncate text-[11px] font-semibold uppercase">{column.name}</h2>
                  {isDoneStage(column.stage) && (
                    <Check className="size-3.5 shrink-0 text-emerald-600" aria-hidden="true" />
                  )}
                  <span className="text-muted-foreground text-[11px] font-medium">{column.activities.length}</span>
                </div>
                <Link
                  to="/dashboard/work-activities/create-new"
                  aria-label={`Add activity to ${column.name}`}
                  className="text-muted-foreground hover:bg-muted hover:text-foreground inline-flex size-6 items-center justify-center rounded-sm">
                  <Plus className="size-4" aria-hidden="true" />
                </Link>
              </header>

              <div className="flex min-h-24 flex-col gap-1.5 px-1 pb-1">
                {column.stage === "PLANNED" && (
                  <form
                    className="bg-background flex items-center gap-2 rounded-[3px] p-1.5 shadow-[0_1px_1px_rgba(9,30,66,0.25),0_0_1px_rgba(9,30,66,0.31)]"
                    onSubmit={(event) => submitActivity(event, column.stage)}>
                    <Textarea
                      aria-label="New To do activity"
                      rows={1}
                      value={title}
                      onChange={(event) => setTitle(event.target.value)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                          event.preventDefault();
                          addActivity(column.stage, event.currentTarget.value);
                        }
                      }}
                      placeholder="What needs to be done?"
                      maxLength={255}
                      required
                      disabled={createActivity.isPending || personnelLoading || activePersonnel.length === 0}
                      className="placeholder:text-muted-foreground focus-visible:ring-primary min-h-8 min-w-0 flex-1 resize-none rounded-sm border-0 bg-transparent px-2 py-1.5 text-sm shadow-none outline-none focus-visible:ring-2"
                    />
                    <Select
                      value={selectedAssignee?.number ?? ""}
                      onValueChange={setAssignedPerson}
                      disabled={personnelLoading || activePersonnel.length === 0}>
                      <SelectTrigger
                        aria-label={selectedAssignee ? `In charge: ${selectedAssignee.name}` : "Select in-charge"}
                        title={selectedAssignee ? `In charge: ${selectedAssignee.name}` : "Select in-charge"}
                        className="size-8 min-w-8 rounded-full border-0 p-0 shadow-none [&>svg:last-child]:hidden">
                        <SelectValue placeholder={<UserRound className="size-4" aria-hidden="true" />}>
                          {selectedAssignee ? (
                            <Avatar size="sm">
                              <AvatarFallback>{getInitials(selectedAssignee.name)}</AvatarFallback>
                            </Avatar>
                          ) : (
                            <UserRound className="size-4" aria-hidden="true" />
                          )}
                        </SelectValue>
                      </SelectTrigger>
                      <SelectContent>
                        {activePersonnel.map((person) => (
                          <SelectItem key={person.number} value={person.number}>
                            <span className="flex items-center gap-2">
                              <Avatar size="sm">
                                <AvatarFallback>{getInitials(person.name)}</AvatarFallback>
                              </Avatar>
                              {person.name}
                            </span>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </form>
                )}

                {column.activities.map((activity) => (
                  <ActivityCard
                    key={activity.number}
                    activity={activity}
                    onDrop={(event) => dropActivity(event, column, activity)}
                  />
                ))}

                {column.activities.length === 0 && (
                  <p className="text-muted-foreground px-2 py-6 text-center text-xs">Drop an activity here</p>
                )}
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}

function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

function ActivityCard({ activity, onDrop }: { activity: WorkActivity; onDrop: (event: React.DragEvent) => void }) {
  const estimate = new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" }).format(
    activity.estimate || 0
  );
  const assignee = activity.assigned_person_name || activity.assigned_person;

  return (
    <article
      className="bg-background hover:bg-muted/50 cursor-grab space-y-2.5 rounded-[3px] p-2.5 shadow-[0_1px_1px_rgba(9,30,66,0.25),0_0_1px_rgba(9,30,66,0.31)] transition-colors active:cursor-grabbing"
      draggable
      onDragStart={(event) => {
        event.dataTransfer.setData("text/plain", activity.number);
        event.dataTransfer.effectAllowed = "move";
      }}
      onDragOver={(event) => event.preventDefault()}
      onDrop={onDrop}>
      <Link
        to="/dashboard/work-activities/edit/$number"
        params={{ number: activity.number }}
        className="hover:text-primary block text-sm leading-snug hover:underline">
        {activity.title}
      </Link>
      {activity.description && <p className="text-muted-foreground line-clamp-2 text-xs">{activity.description}</p>}

      {activity.estimate > 0 && (
        <span className="inline-block max-w-full truncate rounded-[3px] bg-violet-600 px-1 py-px text-[10px] font-bold text-white uppercase">
          {estimate}
        </span>
      )}

      <div className="flex items-center justify-between gap-2">
        <div className="text-muted-foreground flex min-w-0 items-center gap-2 text-[11px] font-medium">
          <span className="flex size-4 shrink-0 items-center justify-center rounded-[3px] bg-emerald-500 text-white">
            <Bookmark className="size-2.5 fill-current" aria-hidden="true" />
          </span>
          <span className="max-w-20 truncate uppercase">{activity.number}</span>
          <span className="flex items-center gap-1 whitespace-nowrap">
            <CalendarDays className="size-3" aria-hidden="true" />
            {activity.estimated_completion_date?.slice(0, 10) || "No due date"}
          </span>
        </div>
        <Avatar size="sm" title={assignee} aria-label={`Assigned to ${assignee}`}>
          <AvatarFallback>{getInitials(assignee)}</AvatarFallback>
        </Avatar>
      </div>
    </article>
  );
}
