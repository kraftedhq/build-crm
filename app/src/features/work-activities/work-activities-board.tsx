import { type ReactNode, type SubmitEvent, useRef, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { addDays, format } from "date-fns";
import { Bookmark, Check, GripVertical, Pencil, Plus, UserRound, X } from "lucide-react";
import { DndProvider, useDrag, useDrop } from "react-dnd";
import { HTML5Backend } from "react-dnd-html5-backend";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import useGetRequest from "@/hooks/use-get-request";
import { getInitials, notifyError, notifySuccess } from "@/lib/utils";
import { patchApi, postApi, toApiError } from "@/services/api-service";
import type { Personnel, Project, WorkActivity, WorkActivityColumn } from "@/types";

const activityDragType = "application/x-work-activity";
const columnDragType = "application/x-work-activity-column";
const noProject = "__no_project__";
const unassigned = "__unassigned__";

const cardShadow = "shadow-[0_1px_1px_rgba(9,30,66,0.25),0_0_1px_rgba(9,30,66,0.31)]";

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

/** Stable identity used for drag & drop between columns (client side only). */
function columnKey(column: WorkActivityColumn) {
  return column.id || column.number || column.stage || column.name;
}

/** What the API expects in `column_numbers`. */
function columnNumber(column: WorkActivityColumn) {
  return column.number || column.id || "";
}

export function WorkActivitiesBoard() {
  const [title, setTitle] = useState("");
  const [isAdding, setIsAdding] = useState(false);
  const [assignedPerson, setAssignedPerson] = useState(unassigned);
  const [projectId, setProjectId] = useState(noProject);
  const queryClient = useQueryClient();
  const { data, isLoading, isError } = useGetRequest<WorkActivityColumn[]>(
    "work-activities/board",
    "work-activities-board"
  );
  const columns = data?.data ?? [];
  const { data: personnelData, isLoading: personnelLoading } = useGetRequest<Personnel[]>(
    "personnel?per_page=100",
    "personnel",
    { queryKey: "personnel" }
  );
  const { data: projectsData, isLoading: projectsLoading } = useGetRequest<Project[]>("projects", "projects", {
    queryKey: "projects"
  });
  const projectNames = new Map((projectsData?.data ?? []).map((project) => [project.id, project.name]));
  const activePersonnel = (personnelData?.data ?? []).filter((person) => person.status === "ACTIVE");
  const selectedAssignee = activePersonnel.find((person) => person.id === assignedPerson);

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
    onError: async (error) => {
      notifyError("Activity could not be moved", toApiError(error).message);
      await refreshBoard();
    }
  });

  const reorderColumns = useMutation({
    mutationFn: (columnNumbers: string[]) =>
      patchApi("work-activities/board/columns/reorder", { column_numbers: columnNumbers }),
    onSuccess: refreshBoard,
    onError: async (error) => {
      notifyError("Board columns could not be reordered", toApiError(error).message);
      await refreshBoard();
    }
  });

  const createActivity = useMutation({
    mutationFn: (payload: { title: string; assigned_person: string; project_id?: string; stage: string }) =>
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

  const updateActivity = useMutation({
    mutationFn: (payload: {
      id: string;
      activity: WorkActivity;
      title: string;
      project_id?: string;
      assigned_person: string;
    }) =>
      patchApi(`work-activities/${payload.id}`, {
        title: payload.title,
        stage: payload.activity.stage,
        position: payload.activity.position ?? 0,
        project_id: payload.project_id ?? "",
        customer_number: payload.activity.customer_id || payload.activity.customer_number || "",
        address: payload.activity.address || "",
        description: payload.activity.description || "",
        assigned_person: payload.assigned_person,
        estimate: payload.activity.estimate || 0,
        notes: payload.activity.notes || "",
        people_involved: payload.activity.people_involved || "",
        tools_needed: payload.activity.tools_needed || "",
        in_charge: payload.activity.in_charge || payload.assigned_person,
        start_date: payload.activity.start_date?.slice(0, 10) || format(new Date(), "yyyy-MM-dd"),
        estimated_completion_date:
          payload.activity.estimated_completion_date?.slice(0, 10) || format(addDays(new Date(), 1), "yyyy-MM-dd")
      }),
    onSuccess: async () => {
      await refreshBoard();
      notifySuccess("Activity updated");
    },
    onError: (error) => notifyError("Activity could not be updated", toApiError(error).message)
  });

  function addActivity(stage: string, value = title) {
    const activityTitle = value.trim();
    if (createActivity.isPending || !stage || !activityTitle) return;
    createActivity.mutate({
      title: activityTitle,
      assigned_person: assignedPerson === unassigned ? "" : assignedPerson,
      project_id: projectId === noProject ? undefined : projectId,
      stage
    });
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
    if (moveActivity.isPending || !id || id === before?.id) return;

    const sourceColumn = columns.find((column) => column.activities.some((activity) => activity.id === id));
    if (!sourceColumn) return;

    const targetActivities = targetColumn.activities.filter((activity) => activity.id !== id);
    const beforeIndex = before ? targetActivities.findIndex((activity) => activity.id === before.id) : -1;
    const position = beforeIndex >= 0 ? beforeIndex : targetActivities.length;

    moveActivity.mutate({ id, stage: targetColumn.stage, position });
  }

  function dropColumn(id: string, targetColumn: WorkActivityColumn) {
    const reordered = [...columns];
    const from = reordered.findIndex((column) => columnKey(column) === id);
    const to = reordered.findIndex((column) => columnKey(column) === columnKey(targetColumn));
    if (from < 0 || to < 0 || from === to) return;

    const [column] = reordered.splice(from, 1);
    reordered.splice(to, 0, column);

    const columnNumbers = reordered.map(columnNumber).filter(Boolean);
    if (columnNumbers.length !== reordered.length) {
      notifyError("Board columns could not be reordered", "A column is missing its number.");
      return;
    }
    reorderColumns.mutate(columnNumbers);
  }

  // Only show the loading state on the very first load. Unmounting the DndProvider
  // during a refetch would cancel drags and re-create the HTML5 backend.
  if (isLoading && columns.length === 0) {
    return <p className="text-muted-foreground py-10 text-center text-sm">Loading board...</p>;
  }
  if (isError && columns.length === 0) {
    return <p className="text-destructive py-10 text-center text-sm">Could not load the work activities board.</p>;
  }

  return (
    <DndProvider backend={HTML5Backend}>
      <div className="space-y-4 bg-white">
        <div className="-mx-1 overflow-x-auto px-1 pb-3">
          <div className="flex min-h-104 items-stretch gap-2.5">
            {columns.map((column) => (
              <BoardColumn
                key={columnKey(column)}
                column={column}
                onDropActivity={(id, before) => dropActivity(id, column, before)}
                onDropColumn={(id) => dropColumn(id, column)}>
                <DraggableColumnHeader column={column} />
                <div className="flex min-h-24 flex-col gap-1 pb-1">
                  {column.activities.map((activity) => (
                    <ActivityCard
                      key={activity.id}
                      activity={activity}
                      projectName={activity.project_id ? projectNames.get(activity.project_id) : undefined}
                      projects={projectsData?.data ?? []}
                      projectsLoading={projectsLoading}
                      personnel={activePersonnel}
                      personnelLoading={personnelLoading}
                      isSaving={updateActivity.isPending}
                      onSave={(title, projectId, assignedPerson) =>
                        updateActivity.mutate({
                          id: activity.id,
                          activity,
                          title,
                          project_id: projectId === noProject ? "" : projectId,
                          assigned_person: assignedPerson === unassigned ? "" : assignedPerson
                        })
                      }
                      onDrop={(id) => dropActivity(id, column, activity)}
                    />
                  ))}

                  {column.activities.length === 0 && column.stage !== "PLANNED" && (
                    <p className="text-muted-foreground px-2 py-6 text-center text-xs">Drop an activity here</p>
                  )}

                  {column.stage === "PLANNED" &&
                    (isAdding ? (
                      <form
                        className={`bg-background flex flex-col gap-1.5 rounded-[3px] p-1.5 ${cardShadow}`}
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
                        <div className="flex min-w-0 items-center gap-1">
                          <Select value={projectId} onValueChange={setProjectId} disabled={projectsLoading}>
                            <SelectTrigger
                              aria-label="Project"
                              title="Project"
                              className="h-8 min-w-0 flex-1 px-2 text-xs">
                              <SelectValue />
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
                          <Select value={assignedPerson} onValueChange={setAssignedPerson} disabled={personnelLoading}>
                            <SelectTrigger
                              aria-label={selectedAssignee ? `Assigned to ${selectedAssignee.name}` : "Unassigned"}
                              title={selectedAssignee ? `Assigned to ${selectedAssignee.name}` : "Unassigned"}
                              className="h-8 min-w-24 gap-1 rounded-sm border-0 px-2 shadow-none [&>svg:last-child]:hidden">
                              <SelectValue>
                                {selectedAssignee ? (
                                  <span className="flex min-w-0 items-center gap-1.5">
                                    <Avatar size="sm">
                                      <AvatarFallback>{getInitials(selectedAssignee.name)}</AvatarFallback>
                                    </Avatar>
                                    <span className="max-w-20 truncate text-xs">{selectedAssignee.name}</span>
                                  </span>
                                ) : (
                                  <span className="flex items-center gap-1.5 text-xs">
                                    <UserRound className="size-4" aria-hidden="true" />
                                    Unassigned
                                  </span>
                                )}
                              </SelectValue>
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value={unassigned}>Unassigned</SelectItem>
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

function ActivityCard({
  activity,
  projectName,
  projects,
  projectsLoading,
  personnel,
  personnelLoading,
  isSaving,
  onSave,
  onDrop
}: {
  activity: WorkActivity;
  projectName?: string;
  projects: Project[];
  projectsLoading: boolean;
  personnel: Personnel[];
  personnelLoading: boolean;
  isSaving: boolean;
  onSave: (title: string, projectId: string, assignedPerson: string) => void;
  onDrop: (id: string) => void;
}) {
  const estimate = new Intl.NumberFormat("en-GB", { style: "currency", currency: "USD" }).format(
    activity.estimate || 0
  );
  const assignee = activity.assigned_person_name || activity.assigned_person;
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(activity.title);
  const [editProjectId, setEditProjectId] = useState(activity.project_id || noProject);
  const [editAssignedPerson, setEditAssignedPerson] = useState(activity.assigned_person || unassigned);
  const selectedAssignee = personnel.find((person) => person.id === editAssignedPerson);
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

  function startEditing() {
    setEditTitle(activity.title);
    setEditProjectId(activity.project_id || noProject);
    setEditAssignedPerson(activity.assigned_person || unassigned);
    setIsEditing(true);
  }

  function cancelEditing() {
    setEditTitle(activity.title);
    setEditProjectId(activity.project_id || noProject);
    setEditAssignedPerson(activity.assigned_person || unassigned);
    setIsEditing(false);
  }

  function submitEdit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const title = editTitle.trim();
    if (!title || isSaving) return;
    onSave(title, editProjectId, editAssignedPerson);
    setIsEditing(false);
  }

  drag(drop(ref));

  if (isEditing) {
    return (
      <article ref={ref} className={`bg-background space-y-1.5 rounded-[3px] p-1.5 ${cardShadow}`}>
        <form
          draggable={false}
          className="flex flex-col gap-1.5"
          onSubmit={submitEdit}
          onKeyDown={(event) => {
            if (event.key === "Escape") cancelEditing();
          }}>
          <Textarea
            autoFocus
            aria-label={`Edit ${activity.title}`}
            rows={2}
            value={editTitle}
            onChange={(event) => setEditTitle(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                event.preventDefault();
                const title = editTitle.trim();
                if (title && !isSaving) onSave(title, editProjectId, editAssignedPerson);
                if (title && !isSaving) setIsEditing(false);
              }
            }}
            placeholder="What needs to be done?"
            maxLength={255}
            required
            disabled={isSaving}
            className="placeholder:text-muted-foreground focus-visible:ring-primary min-h-12 min-w-0 resize-none rounded-sm border-0 bg-transparent px-2 py-1.5 text-sm shadow-none outline-none focus-visible:ring-2"
          />
          <div className="flex min-w-0 items-center gap-1">
            <Select value={editProjectId} onValueChange={setEditProjectId} disabled={projectsLoading || isSaving}>
              <SelectTrigger aria-label="Project" title="Project" className="h-8 min-w-0 flex-1 px-2 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={noProject}>No project specified</SelectItem>
                {projects.map((project) => (
                  <SelectItem key={project.id} value={project.id}>
                    {project.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select
              value={editAssignedPerson}
              onValueChange={setEditAssignedPerson}
              disabled={personnelLoading || isSaving}>
              <SelectTrigger
                aria-label={selectedAssignee ? `Assigned to ${selectedAssignee.name}` : "Unassigned"}
                title={selectedAssignee ? `Assigned to ${selectedAssignee.name}` : "Unassigned"}
                className="h-8 min-w-24 gap-1 rounded-sm border-0 px-2 shadow-none [&>svg:last-child]:hidden">
                <SelectValue>
                  {selectedAssignee ? (
                    <span className="flex min-w-0 items-center gap-1.5">
                      <Avatar size="sm">
                        <AvatarFallback>{getInitials(selectedAssignee.name)}</AvatarFallback>
                      </Avatar>
                      <span className="max-w-20 truncate text-xs">{selectedAssignee.name}</span>
                    </span>
                  ) : (
                    <span className="flex items-center gap-1.5 text-xs">
                      <UserRound className="size-4" aria-hidden="true" />
                      Unassigned
                    </span>
                  )}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={unassigned}>Unassigned</SelectItem>
                {personnel.map((person) => (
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
              type="submit"
              disabled={isSaving || !editTitle.trim()}
              aria-label="Save changes"
              className="text-muted-foreground hover:bg-muted hover:text-foreground inline-flex size-6 items-center justify-center rounded-sm disabled:opacity-50">
              <Check className="size-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={cancelEditing}
              disabled={isSaving}
              aria-label="Cancel editing"
              className="text-muted-foreground hover:bg-muted hover:text-foreground inline-flex size-6 items-center justify-center rounded-sm disabled:opacity-50">
              <X className="size-4" aria-hidden="true" />
            </button>
          </div>
        </form>
      </article>
    );
  }

  return (
    <article
      ref={ref}
      className={`group bg-background hover:bg-muted/50 cursor-grab space-y-2.5 rounded-[3px] p-3 transition-colors active:cursor-grabbing ${cardShadow} ${isDragging ? "opacity-40" : ""} ${isOver ? "ring-primary ring-1" : ""}`}>
      {/* draggable={false}: stops the browser from natively dragging the link instead of the card */}
      <div className="flex items-start justify-between gap-2">
        <button
          type="button"
          onClick={startEditing}
          draggable={false}
          className="text-foreground hover:text-primary min-w-0 flex-1 cursor-text text-left text-sm leading-snug">
          {activity.title}
        </button>
        <button
          type="button"
          onClick={startEditing}
          draggable={false}
          aria-label={`Edit ${activity.title}`}
          className="text-muted-foreground hover:bg-muted hover:text-foreground -mt-1 -mr-1 inline-flex size-7 shrink-0 items-center justify-center rounded-sm opacity-0 transition-opacity group-hover:opacity-100 focus:opacity-100">
          <Pencil className="size-3.5" aria-hidden="true" />
        </button>
      </div>
      <div className="flex min-w-0 items-center gap-2">
        {projectName ? (
          <span className="inline-block max-w-full min-w-0 truncate rounded-[3px] bg-violet-600 px-1 py-px text-[10px] font-bold text-white uppercase">
            {projectName}
          </span>
        ) : (
          <p className="text-muted-foreground max-w-full min-w-0 truncate text-xs">No project specified</p>
        )}
        {activity.estimate > 0 && (
          <span className="bg-muted text-muted-foreground inline-block shrink-0 rounded-[3px] px-1 py-px text-[11px] font-semibold">
            {estimate}
          </span>
        )}
      </div>

      {activity.epic && (
        <div className="flex flex-wrap gap-1">
          <span
            className={`inline-block max-w-full truncate rounded-[3px] px-1 py-px text-[11px] font-bold uppercase ${epicStyle(activity.epic)}`}>
            {activity.epic}
          </span>
        </div>
      )}

      <div className="flex items-center justify-between gap-2">
        <div className="text-muted-foreground flex min-w-0 items-center gap-2 text-xs font-semibold">
          <span className="flex size-4 shrink-0 items-center justify-center rounded-[3px] bg-emerald-500 text-white">
            <Bookmark className="size-2.5 fill-current" aria-hidden="true" />
          </span>
          <span className="truncate uppercase">{activity.number || "Unnumbered"}</span>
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
  const [{ isOver }, drop] = useDrop(
    () => ({
      accept: [activityDragType, columnDragType],
      drop(item: { type: string; id: string }, monitor) {
        // A nested target (an activity card) already handled this drop.
        if (monitor.didDrop()) return;
        if (item.type === activityDragType) {
          onDropActivity(item.id);
        } else if (item.type === columnDragType) {
          onDropColumn(item.id);
        }
      },
      collect: (monitor) => ({ isOver: monitor.isOver({ shallow: true }) })
    }),
    [onDropActivity, onDropColumn]
  );
  drop(ref);

  return (
    <section
      ref={ref}
      className={`bg-muted/60 min-w-[min(16rem,85vw)] flex-1 basis-0 rounded-md p-1 transition-shadow ${isOver ? "ring-primary/40 ring-2" : ""}`}
      aria-label={`${column.name} column`}>
      {children}
    </section>
  );
}

function DraggableColumnHeader({ column }: { column: WorkActivityColumn }) {
  const ref = useRef<HTMLElement>(null);
  const [{ isDragging }, drag] = useDrag(
    () => ({
      type: columnDragType,
      item: { type: columnDragType, id: columnKey(column) },
      collect: (monitor) => ({
        isDragging: monitor.isDragging()
      })
    }),
    [column.id, column.number, column.stage, column.name]
  );
  drag(ref);

  return (
    <header
      ref={ref}
      className="group flex h-10 cursor-grab items-center justify-between gap-2 px-2.5 active:cursor-grabbing"
      style={{ opacity: isDragging ? 0.5 : 1 }}>
      <div className="text-muted-foreground flex min-w-0 items-center gap-2">
        <GripVertical
          className="size-3.5 shrink-0 opacity-0 transition-opacity group-hover:opacity-100"
          aria-label="Drag to reorder column"
        />
        <h2 className="truncate text-xs font-semibold uppercase">{column.name}</h2>
        {isDoneStage(column.stage) && <Check className="size-4 shrink-0 text-emerald-600" aria-hidden="true" />}
        <span className="text-xs font-normal">{column.activities.length}</span>
      </div>
      <Link
        to="/dashboard/work-activities/create-new"
        draggable={false}
        aria-label={`Add activity to ${column.name}`}
        className="text-muted-foreground hover:bg-muted hover:text-foreground inline-flex size-6 items-center justify-center rounded-sm opacity-0 transition-opacity group-hover:opacity-100">
        <Plus className="size-4" aria-hidden="true" />
      </Link>
    </header>
  );
}
