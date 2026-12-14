import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Eye, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger
} from "@/components/ui/sheet";
import useGetRequest from "@/hooks/use-get-request";
import type { Department } from "@/types";

export function DepartmentDetailsSheet({ department }: { department: Department }) {
  const [open, setOpen] = useState(false);
  const { data, isLoading, isError } = useGetRequest<Department>(
    open ? `departments/${department.id}` : "",
    `department-${department.id}`,
    { id: department.id, enabled: open, queryKey: "department" }
  );
  const details = data?.data;
  const personnel = details?.personnel ?? [];

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button size="icon-sm" variant="ghost" aria-label={`View ${department.name}`}>
          <Eye aria-hidden="true" />
        </Button>
      </SheetTrigger>
      <SheetContent className="w-full overflow-y-auto sm:max-w-lg">
        <SheetHeader>
          <SheetTitle>Department details</SheetTitle>
          <SheetDescription>View department details and assigned personnel.</SheetDescription>
        </SheetHeader>

        {isLoading ? (
          <p className="text-muted-foreground p-4 text-sm">Loading department...</p>
        ) : isError || !details ? (
          <p className="text-destructive p-4 text-sm">Could not load department details.</p>
        ) : (
          <>
            <div className="flex flex-1 flex-col gap-6 p-4">
              <dl className="grid gap-5 sm:grid-cols-2">
                <div>
                  <dt className="text-muted-foreground text-sm">Department</dt>
                  <dd className="mt-1 text-sm font-medium">{details.name}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground text-sm">Number</dt>
                  <dd className="mt-1 text-sm font-medium">{details.number || "—"}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground text-sm">Department head</dt>
                  <dd className="mt-1 text-sm font-medium">{details.head?.name || "Unassigned"}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground text-sm">Status</dt>
                  <dd className="mt-1 text-sm font-medium">{details.status === "active" ? "Active" : "Inactive"}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground text-sm">Personnel</dt>
                  <dd className="mt-1 text-sm font-medium">{details.personnel_count}</dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-muted-foreground text-sm">Description</dt>
                  <dd className="mt-1 text-sm whitespace-pre-wrap">{details.description || "No description"}</dd>
                </div>
              </dl>

              <section className="space-y-2">
                <h2 className="text-sm font-semibold">Personnel</h2>
                {personnel.length ? (
                  <ul className="divide-y rounded-md border">
                    {personnel.map((person) => (
                      <li key={person.id} className="flex items-center justify-between gap-3 px-3 py-2 text-sm">
                        <span className="font-medium">{person.name}</span>
                        <span className="text-muted-foreground">{person.job_title || "—"}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-muted-foreground text-sm">No personnel assigned.</p>
                )}
              </section>
            </div>

            <SheetFooter>
              <Button asChild variant="default">
                <Link to="/dashboard/departments/edit/$id" params={{ id: department.id }}>
                  <Pencil aria-hidden="true" />
                  Edit department
                </Link>
              </Button>
            </SheetFooter>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
