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
import type { ManagedUser } from "@/types";
import { roleLabel, statusLabel } from "./user-management-options";

export function UserDetailsSheet({ user }: { user: ManagedUser }) {
  const [open, setOpen] = useState(false);
  const { data, isLoading, isError } = useGetRequest<ManagedUser>(open ? `users/${user.id}` : "", `user-${user.id}`, {
    id: user.id,
    enabled: open
  });
  const details = data?.data;

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button size="icon-sm" variant="ghost" aria-label={`View ${user.name}`}>
          <Eye aria-hidden="true" />
        </Button>
      </SheetTrigger>
      <SheetContent className="w-full overflow-y-auto sm:max-w-lg">
        <SheetHeader>
          <SheetTitle>User details</SheetTitle>
          <SheetDescription>View CRM access and contact details for {user.name}.</SheetDescription>
        </SheetHeader>
        {isLoading ? (
          <p className="text-muted-foreground p-4 text-sm">Loading user...</p>
        ) : isError || !details ? (
          <p className="text-destructive p-4 text-sm">Could not load this user.</p>
        ) : (
          <>
            <div className="flex flex-1 flex-col space-y-5 p-4">
              <dl className="grid gap-5 sm:grid-cols-2">
                <div>
                  <dt className="text-muted-foreground text-sm">Name</dt>
                  <dd className="mt-1 text-sm font-medium">{details.name}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground text-sm">Status</dt>
                  <dd className="mt-1 text-sm font-medium">{statusLabel(details.status)}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground text-sm">Email</dt>
                  <dd className="mt-1 text-sm font-medium break-all">{details.email}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground text-sm">Telephone</dt>
                  <dd className="mt-1 text-sm font-medium">{details.phone || "—"}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground text-sm">Role</dt>
                  <dd className="mt-1 text-sm font-medium">{roleLabel(details.role)}</dd>
                </div>
              </dl>
            </div>
            <SheetFooter>
              <Button asChild>
                <Link to="/dashboard/settings/users/edit/$id" params={{ id: user.id }}>
                  <Pencil aria-hidden="true" />
                  Edit user
                </Link>
              </Button>
            </SheetFooter>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
