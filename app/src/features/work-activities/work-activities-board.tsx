import { type ReactNode, type SubmitEvent, useRef, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { addDays, format } from "date-fns";
import { Bookmark, Check, GripVertical, Plus, UserRound, X } from "lucide-react";
import { DndProvider, useDrag, useDrop } from "react-dnd";
import { HTML5Backend } from "react-dnd-html5-backend";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import useGetRequest from "@/hooks/use-get-request";
import { getInitials, notifyError, notifySuccess } from "@/lib/utils";
import { patchApi, postApi, toApiError } from "@/services/api-service";
import type { Personnel, WorkActivity, WorkActivityColumn } from "@/types";

const activityDragType = "application/x-work-activity";
const columnDragType = "application/x-work-activity-column";

const cardShadow = "shadow-[0_1px_1px_rgba(9,30,66,0.25),0_0_1px_rgba(9,30,66,0.31)]";

// Jira-style epic label colours. Same epic name always gets the same colour.
const epicStyles = [
  "bg-blue-600 text-white",
  "bg-emerald-700 text-white",
  "bg-violet-600 text-white",
  "bg-yellow-400 text-neutral-900"
];

function epicStyle(name: string) {
  let hash = 0;
  for (const char of name) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return epicStyles[hash % epicStyles.length];
}

const isDoneStage = (stage: string) => /done|complete/i.test(stage);

function columnId(column: WorkActivityColumn) {
  return column.id || column.number || "";
}

export function WorkActivitiesBoard() {
  const [title, setTitle] = useState("");
  const [isAdding, setIsAdding] = useState(false);
  const [assignedPerson, setAssignedPerson] = useState("");
  const queryClient = useQueryClient();
  const { data, isLoading, isError } = useGetRequest<WorkActivityColumn[]>(
    "work-activities/board",
    "work-activities-board"
  );
  const columns = data?.data ?? [];
  const { data: personnelData, isLoading: personnelLoading } = useGetRequest<Personnel[]>("personnel", "personnel");
  const activePersonnel = (personnelData?.data ?? []).filter((person) => person.status === "ACTIVE");
  const selectedAssignee = activePersonnel.find((person) => person.id === assignedPerson) ?? activePersonnel[0];

  const refreshBoard = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["work-activities-board"] }),
      queryClient.invalidateQueries({ queryKey: ["work-activities"] })
    ]);
  };

  const moveActivity = useMutation({
    mutationFn: (payload: { id: string; stage: string; position: number }) =>
      patchApi(`work-activities/board/${payload.id}/move`, { stage: payload.stage, position: payload.position }),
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
    const assignee = assignedPerson || activePersonnel[0]?.id || "";
    const activityTitle = value.trim();
    if (createActivity.isPending || !stage || !activityTitle) return;
    createActivity.mutate({ title: activityTitle, assigned_person: assignee, stage });
  }

  function submitActivity(event: SubmitEvent<HTMLFormElement>, stage: string) {
    event.preventDefault();
    addActivity(stage);
  }

  function closeAddForm() {
    setIsAdding(false);
    setTitle("");
  }

  function dropActivity(id: string, targetColumn: WorkActivityColumn, before?: WorkActivity) {
    if (!id || id === before?.id) return;

    const sourceColumn = columns.find((column) => column.activities.some((activity) => activity.id === id));
    if (!sourceColumn) return;
    const targetActivities = targetColumn.activities.filter((activity) => activity.id !== id);
    const position = before
      ? targetActivities.findIndex((activity) => activity.id === before.id)
      : targetActivities.length;
    void moveActivity.mutate({ id, stage: targetColumn.stage, position: Math.max(position, 0) });
  }

  function dropColumn(id: string, targetColumn: WorkActivityColumn) {
    const reordered = [...columns];
    const from = reordered.findIndex((column) => columnId(column) === id);
    const to = reordered.findIndex((column) => columnId(column) === columnId(targetColumn));
    if (from < 0 || to < 0 || from === to) return;
    const [column] = reordered.splice(from, 1);
    reordered.splice(to, 0, column);
    const columnNumbers = reordered.map(columnId).filter(Boolean);
    if (columnNumbers.length !== reordered.length) return;
    void reorderColumns.mutate(columnNumbers);
  }

  if (isLoading) return <p className="text-muted-foreground py-10 text-center text-sm">Loading board...</p>;
  if (isError)
    return <p className="text-destructive py-10 text-center text-sm">Could not load the work activities board.</p>;

  return (
    <DndProvider backend={HTML5Backend}>
      <div className="space-y-4 bg-white">
        <div className="-mx-1 overflow-x-auto px-1 pb-3">
          <div className="flex min-h-104 items-stretch gap-2.5">
            {columns.map((column) => (
              <BoardColumn
                key={columnId(column)}
                column={column}
                onDropActivity={(id, before) => dropActivity(id, column, before)}
                onDropColumn={(id) => dropColumn(id, column)}>
                <DraggableColumnHeader column={column} />
                <div className="flex min-h-24 flex-col gap-1 pb-1">
                  {column.activities.map((activity) => (
                    <ActivityCard
                      key={activity.id}
                      activity={activity}
                      onDrop={(id) => dropActivity(id, column, activity)}
                    />
                  ))}

                  {column.activities.length === 0 && column.stage !== "PLANNED" && (
                    <p className="text-muted-foreground px-2 py-6 text-center text-xs">Drop an activity here</p>
                  )}

                  {column.stage === "PLANNED" &&
                    (isAdding ? (
                      <form
                        className={`bg-background flex items-start gap-2 rounded-[3px] p-1.5 ${cardShadow}`}
                        onSubmit={(event) => submitActivity(event, column.stage)}>
                        <Textarea
                          autoFocus
                          aria-label="New To do activity"
                          rows={2}
                          value={title}
                          onChange={(event) => setTitle(event.target.value)}
                          onKeyDown={(event) => {
                            if (event.key === "Escape") {
                              closeAddForm();
                              return;
                            }
                            if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                              event.preventDefault();
                              addActivity(column.stage, event.currentTarget.value);
                            }
                          }}
                          placeholder="What needs to be done?"
                          maxLength={255}
                          required
                          disabled={createActivity.isPending}
                          className="placeholder:text-muted-foreground focus-visible:ring-primary min-h-12 min-w-0 flex-1 resize-none rounded-sm border-0 bg-transparent px-2 py-1.5 text-sm shadow-none outline-none focus-visible:ring-2"
                        />
                        <div className="flex flex-col items-center gap-1">
                          <Select
                            value={selectedAssignee?.id ?? ""}
                            onValueChange={setAssignedPerson}
                            disabled={personnelLoading}>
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
                                <SelectItem key={person.id} value={person.id}>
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
                          <button
                            type="button"
                            onClick={closeAddForm}
                            aria-label="Cancel"
                            className="text-muted-foreground hover:bg-muted hover:text-foreground inline-flex size-6 items-center justify-center rounded-sm">
                            <X className="size-4" aria-hidden="true" />
                          </button>
                        </div>
                      </form>
                    ) : (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setIsAdding(true)}
                        className="text-muted-foreground hover:text-foreground hover:bg-muted h-8 justify-start gap-1.5 px-2.5 text-sm font-normal">
                        <Plus className="size-4" aria-hidden="true" />
                        Create
                      </Button>
                    ))}
                </div>
              </BoardColumn>
            ))}
          </div>
        </div>
      </div>
    </DndProvider>
  );
}

function ActivityCard({ activity, onDrop }: { activity: WorkActivity; onDrop: (id: string) => void }) {
  const estimate = new Intl.NumberFormat("en-GB", { style: "currency", currency: "USD" }).format(
    activity.estimate || 0
  );
  const assignee = activity.assigned_person_name || activity.assigned_person;
  const ref = useRef<HTMLElement>(null);

  const [{ isDragging }, drag] = useDrag(
    () => ({
      type: activityDragType,
      item: { type: activityDragType, id: activity.id },
      collect: (monitor) => ({ isDragging: monitor.isDragging() })
    }),
    [activity.id]
  );

  const [{ isOver }, drop] = useDrop(
    () => ({
      accept: activityDragType,
      drop: (item: { id: string }) => {
        onDrop(item.id);
      },
      collect: (monitor) => ({ isOver: monitor.isOver({ shallow: true }) })
    }),
    [onDrop]
  );

  drag(ref);
  drop(ref);

  return (
    <article
      ref={ref}
      className={`bg-background hover:bg-muted/50 cursor-grab space-y-2.5 rounded-[3px] p-3 transition-colors active:cursor-grabbing ${cardShadow} ${isDragging ? "opacity-40" : ""} ${isOver ? "ring-primary ring-1" : ""}`}>
      <Link
        to="/dashboard/work-activities/edit/$id"
        params={{ id: activity.id }}
        className="text-foreground hover:text-primary block text-sm leading-snug">
        {activity.title}
      </Link>

      {(activity.epic || activity.estimate > 0) && (
        <div className="flex flex-wrap gap-1">
          {activity.epic && (
            <span
              className={`inline-block max-w-full truncate rounded-[3px] px-1 py-px text-[11px] font-bold uppercase ${epicStyle(activity.epic)}`}>
              {activity.epic}
            </span>
          )}
          {activity.estimate > 0 && (
            <span className="bg-muted text-muted-foreground inline-block rounded-[3px] px-1 py-px text-[11px] font-semibold">
              {estimate}
            </span>
          )}
        </div>
      )}

      <div className="flex items-center justify-between gap-2">
        <div className="text-muted-foreground flex min-w-0 items-center gap-2 text-xs font-semibold">
          <span className="flex size-4 shrink-0 items-center justify-center rounded-[3px] bg-emerald-500 text-white">
            <Bookmark className="size-2.5 fill-current" aria-hidden="true" />
          </span>
          <span className="truncate uppercase">{activity.number ?? activity.id}</span>
        </div>
        <Avatar size="sm" title={assignee} aria-label={`Assigned to ${assignee}`}>
          <AvatarFallback>{getInitials(assignee)}</AvatarFallback>
        </Avatar>
      </div>
    </article>
  );
}

function BoardColumn({
  column,
  children,
  onDropActivity,
  onDropColumn
}: {
  column: WorkActivityColumn;
  children: ReactNode;
  onDropActivity: (id: string, before?: WorkActivity) => void;
  onDropColumn: (id: string) => void;
}) {
  const ref = useRef<HTMLElement>(null);
  const [, drop] = useDrop({
    accept: [activityDragType, columnDragType],
    drop(item: { type: string; id: string }, monitor) {
      if (monitor.didDrop()) return;
      if (item.type === activityDragType) {
        onDropActivity(item.id);
      } else if (item.type === columnDragType) {
        onDropColumn(item.id);
      }
    }
  });
  drop(ref);

  return (
    <section
      ref={ref}
      className="bg-muted/60 min-w-[min(16rem,85vw)] flex-1 basis-0 rounded-md p-1"
      aria-label={`${column.name} column`}>
      {children}
    </section>
  );
}

function DraggableColumnHeader({ column }: { column: WorkActivityColumn }) {
  const ref = useRef<HTMLElement>(null);
  const [{ isDragging }, drag] = useDrag({
    type: columnDragType,
    item: { type: columnDragType, id: columnId(column) },
    collect: (monitor) => ({
      isDragging: monitor.isDragging()
    })
  });
  drag(ref);

  return (
    <header
      ref={ref}
      className="group flex h-10 items-center justify-between gap-2 px-2.5"
      style={{ opacity: isDragging ? 0.5 : 1 }}>
      <div className="text-muted-foreground flex min-w-0 items-center gap-2">
        <GripVertical
          className="size-3.5 shrink-0 cursor-grab opacity-0 transition-opacity group-hover:opacity-100"
          aria-label="Drag to reorder column"
        />
        <h2 className="truncate text-xs font-semibold uppercase">{column.name}</h2>
        {isDoneStage(column.stage) && <Check className="size-4 shrink-0 text-emerald-600" aria-hidden="true" />}
        <span className="text-xs font-normal">{column.activities.length}</span>
      </div>
      <Link
        to="/dashboard/work-activities/create-new"
        aria-label={`Add activity to ${column.name}`}
        className="text-muted-foreground hover:bg-muted hover:text-foreground inline-flex size-6 items-center justify-center rounded-sm opacity-0 transition-opacity group-hover:opacity-100">
        <Plus className="size-4" aria-hidden="true" />
      </Link>
    </header>
  );
}
