import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { Pencil, Search, Trash2, UserPlus } from "lucide-react";
import { useConfirmDialog } from "@/components/confirm-dialog";
import { DataPagination } from "@/components/data-pagination";
import { EntityPageActions } from "@/components/entity-list-actions";
import { FeatureLayout } from "@/components/layouts/feature-layout";
import { StatusFilter } from "@/components/status-filter";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import useGetRequest from "@/hooks/use-get-request";
import { notifyError, notifySuccess } from "@/lib/utils";
import { deleteApi } from "@/services/api-service";
import type { ManagedUser } from "@/types";
import { InviteUserForm } from "./invite-user-form";
import { UserDetailsSheet } from "./user-details-sheet";
import { roleLabel, statusLabel } from "./user-management-options";

const userStatusOptions = [
  { value: "ALL", label: "All Users" },
  { value: "ACTIVE", label: "Active" },
  { value: "INACTIVE", label: "Inactive" },
  { value: "PENDING", label: "Pending" }
];

const PAGE_SIZE = 20;

export function UsersPage() {
  const confirmDialog = useConfirmDialog();
  const { data, isLoading, isError } = useGetRequest<ManagedUser[]>("users", "users");
  const [inviteOpen, setInviteOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("ALL");
  const [page, setPage] = useState(1);
  const queryClient = useQueryClient();
  const deleteUser = useMutation({
    mutationFn: (id: string) => deleteApi(`users/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["users"] })
  });
  const users = (data?.data ?? []).filter((user) => {
    const term = search.trim().toLowerCase();
    const matchesStatus = status === "ALL" || user.status === status;
    return (
      matchesStatus &&
      (!term || [user.name, user.email, user.role, user.status].some((value) => value.toLowerCase().includes(term)))
    );
  });
  const visibleUsers = users.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  function exportUsers() {
    const escape = (value: unknown) => `"${String(value ?? "").replaceAll('"', '""')}"`;
    const csv = [
      ["Name", "Email", "Phone", "Role", "Status"],
      ...users.map((user) => [user.name, user.email, user.phone ?? "", roleLabel(user.role), statusLabel(user.status)])
    ]
      .map((row) => row.map(escape).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "users.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  async function removeUser(user: ManagedUser) {
    if (
      !(await confirmDialog({
        title: "Remove CRM access",
        description: `Remove CRM access for ${user.name}?`,
        confirmLabel: "Remove"
      }))
    )
      return;
    try {
      await deleteUser.mutateAsync(user.id);
      notifySuccess("User access removed");
    } catch (error) {
      notifyError(error instanceof Error ? error.message : "User could not be deleted");
    }
  }

  return (
    <FeatureLayout
      icon="users"
      title={
        <StatusFilter
          value={status}
          options={userStatusOptions}
          ariaLabel="Filter users by status"
          onValueChange={(value) => {
            setStatus(value);
            setPage(1);
          }}
        />
      }
      description="Manage CRM access, roles, and invitations."
      action={
        <EntityPageActions
          createAction={
            <Sheet open={inviteOpen} onOpenChange={setInviteOpen}>
              <SheetTrigger asChild>
                <Button>
                  <UserPlus aria-hidden="true" />
                  Invite user
                </Button>
              </SheetTrigger>
              <SheetContent className="w-full overflow-y-auto sm:max-w-lg">
                <SheetHeader>
                  <SheetTitle>Invite a user</SheetTitle>
                  <SheetDescription>Send an invitation to join the CRM.</SheetDescription>
                </SheetHeader>
                <InviteUserForm onInvited={() => setInviteOpen(false)} />
              </SheetContent>
            </Sheet>
          }
          onExportAll={exportUsers}
          onRefresh={() => {
            void queryClient.invalidateQueries({ queryKey: ["users"] });
            notifySuccess("User list refreshed");
          }}
        />
      }>
      <div className="max-w-sm space-y-1.5">
        <Label htmlFor="user-search">Search users</Label>
        <div className="relative">
          <Search
            aria-hidden="true"
            className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2"
          />
          <Input
            id="user-search"
            className="pl-9"
            placeholder="Name, email, role, or status"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
          />
        </div>
      </div>
      <div className="bg-background overflow-hidden">
        <DataTable
          data={visibleUsers}
          isLoading={isLoading}
          isError={isError}
          loadingMessage="Loading users..."
          errorMessage="Could not load users."
          emptyMessage={
            search ? "No users match that search." : "No users to manage yet. Invite someone to get started."
          }
          columns={[
            { header: "Name", accessor: "name", cell: (user) => user.name },
            {
              header: "Status",
              accessor: "status",
              cell: (user) => (
                <span className={user.status === "ACTIVE" ? "text-emerald-700" : "text-muted-foreground"}>
                  {statusLabel(user.status)}
                </span>
              )
            },
            { header: "Email", accessor: "email", cell: (user) => user.email },
            { header: "Phone", accessor: "phone", cell: (user) => user.phone || "—" },
            { header: "Role", accessor: "role", cell: (user) => roleLabel(user.role) },
            {
              header: <span className="block text-right">Actions</span>,
              className: "text-right",
              cell: (user) => (
                <div className="flex justify-end gap-1">
                  <UserDetailsSheet user={user} />
                  <Button asChild size="icon-sm" variant="ghost" aria-label={`Edit ${user.name}`}>
                    <Link to="/dashboard/settings/users/edit/$id" params={{ id: user.id }}>
                      <Pencil aria-hidden="true" />
                    </Link>
                  </Button>
                  <Button
                    size="icon-sm"
                    variant="ghost"
                    aria-label={`Delete ${user.name}`}
                    disabled={deleteUser.isPending}
                    onClick={() => void removeUser(user)}>
                    <Trash2 aria-hidden="true" />
                  </Button>
                </div>
              )
            }
          ]}
        />
      </div>
      <DataPagination
        page={page}
        pageSize={PAGE_SIZE}
        totalCount={users.length}
        itemLabel="users"
        disabled={isLoading}
        onPageChange={setPage}
      />
    </FeatureLayout>
  );
}
