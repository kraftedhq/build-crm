import { Link, useParams } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import useGetRequest from "@/hooks/use-get-request";
import type { ManagedUser } from "@/types";
import { roleLabel, statusLabel } from "./user-management-options";

export function UserDetailsPage() {
  const { id } = useParams({ from: "/dashboard/settings/users/$id" });
  const { data, isLoading, isError } = useGetRequest<Omit<ManagedUser, "number">>(`users/${id}`, `user-${id}`, { id });
  const user = data?.data;

  if (isLoading) return <p className="text-muted-foreground text-sm">Loading user...</p>;
  if (isError || !user) return <p className="text-destructive text-sm">Could not load this user.</p>;

  return (
    <section className="space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-muted-foreground text-sm">CRM user</p>
          <h1 className="text-xl font-semibold">{user.name}</h1>
        </div>
        <Button asChild variant="outline">
          <Link to="/dashboard/settings/users/edit/$id" params={{ id }}>
            Edit user
          </Link>
        </Button>
      </header>
      <dl className="grid gap-x-8 gap-y-5 border-t py-5 sm:grid-cols-2 lg:grid-cols-3">
        <div>
          <dt className="text-muted-foreground text-sm">Email</dt>
          <dd className="mt-1 text-sm font-medium break-all">{user.email}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground text-sm">Telephone</dt>
          <dd className="mt-1 text-sm font-medium">{user.phone || "—"}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground text-sm">Role</dt>
          <dd className="mt-1 text-sm font-medium">{roleLabel(user.role)}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground text-sm">Status</dt>
          <dd className="mt-1 text-sm font-medium">{statusLabel(user.status)}</dd>
        </div>
      </dl>
    </section>
  );
}
