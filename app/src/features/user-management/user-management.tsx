import { type SubmitEvent, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link, Navigate, Outlet, useNavigate, useParams } from "@tanstack/react-router";
import { Eye, Pencil, Search, Trash2, UserPlus } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useConfirmDialog } from "@/components/confirm-dialog";
import { FeatureLayout } from "@/components/layouts/feature-layout";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger
} from "@/components/ui/sheet";
import { configProperties } from "@/config";
import { useAuth } from "@/hooks/use-auth";
import useGetRequest from "@/hooks/use-get-request";
import usePatchRequest from "@/hooks/use-patch-request";
import usePostRequest from "@/hooks/use-post-request";
import { inviteUserSchema } from "@/lib/form-schemas";
import { notifyError, notifySuccess } from "@/lib/utils";
import { deleteApi } from "@/services/api-service";
import type {
  InviteUserPayload,
  ManagedUser,
  ManagedUserRole,
  ManagedUserStatus,
  UpdateManagedUserPayload
} from "@/types";

const roles: Array<{ value: ManagedUserRole; label: string }> = [
  { value: "STAFF", label: "Staff" },
  { value: "ADMIN", label: "Administrator" }
];

const statuses: Array<{ value: ManagedUserStatus; label: string }> = [
  { value: "ACTIVE", label: "ACTIVE" },
  { value: "INACTIVE", label: "INACTIVE" },
  { value: "PENDING", label: "PENDING" }
];

export function UserManagementLayout() {
  const { userRole } = useAuth();
  if (userRole !== configProperties.roles.admin) return <Navigate to="/dashboard" />;
  return <Outlet />;
}

export function UsersPage() {
  const confirmDialog = useConfirmDialog();
  const { data, isLoading, isError } = useGetRequest<ManagedUser[]>("users", "users");
  const [inviteOpen, setInviteOpen] = useState(false);
  const [search, setSearch] = useState("");
  const queryClient = useQueryClient();
  const deleteUser = useMutation({
    mutationFn: (number: string) => deleteApi(`users/${number}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["users"] })
  });
  const users = (data?.data ?? []).filter((user) => {
    const term = search.trim().toLowerCase();
    return !term || [user.name, user.email, user.role, user.status].some((value) => value.toLowerCase().includes(term));
  });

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
      title="User Management"
      description="Manage CRM access, roles, and invitations."
      action={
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
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
      </div>

      <div className="bg-background overflow-hidden">
        <DataTable
          data={users}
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
                    onClick={() => removeUser(user)}>
                    <Trash2 aria-hidden="true" />
                  </Button>
                </div>
              )
            }
          ]}
        />
      </div>
      <p className="text-muted-foreground text-sm">{data?.total ?? data?.data?.length ?? 0} users</p>
    </FeatureLayout>
  );
}

function InviteUserForm({ onInvited }: { onInvited: () => void }) {
  type InviteUserInput = z.input<typeof inviteUserSchema>;
  type InviteUserValues = z.output<typeof inviteUserSchema>;

  const inviteUser = usePostRequest({ url: "auth/account/invite", queryKey: "users" });
  const form = useForm<InviteUserInput, unknown, InviteUserValues>({
    resolver: zodResolver(inviteUserSchema),
    defaultValues: {
      first_name: "",
      other_name: "",
      email: "",
      telephone: "",
      role: "STAFF"
    }
  });

  async function submit(payload: InviteUserValues) {
    try {
      await inviteUser.mutateAsync(payload as InviteUserPayload);
      notifySuccess("Invitation sent");
      form.reset();
      onInvited();
    } catch (error) {
      notifyError(error instanceof Error ? error.message : "Invitation could not be sent");
    }
  }

  return (
    <Form {...form}>
      <form noValidate className="flex flex-1 flex-col gap-5 px-4" onSubmit={form.handleSubmit(submit)}>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            control={form.control}
            name="first_name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  First name <span className="text-destructive">*</span>
                </FormLabel>
                <FormControl>
                  <Input {...field} autoComplete="given-name" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="other_name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  Last name <span className="text-destructive">*</span>
                </FormLabel>
                <FormControl>
                  <Input {...field} autoComplete="family-name" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem className="sm:col-span-2">
                <FormLabel>
                  Email <span className="text-destructive">*</span>
                </FormLabel>
                <FormControl>
                  <Input {...field} type="email" autoComplete="email" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="telephone"
            render={({ field }) => (
              <FormItem className="sm:col-span-2">
                <FormLabel>Telephone</FormLabel>
                <FormControl>
                  <Input {...field} type="tel" autoComplete="tel" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="role"
            render={({ field }) => (
              <FormItem className="sm:col-span-2">
                <FormLabel>
                  Role <span className="text-destructive">*</span>
                </FormLabel>
                <Select value={field.value} onValueChange={field.onChange}>
                  <FormControl>
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {roles.map((item) => (
                      <SelectItem key={item.value} value={item.value}>
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <SheetFooter className="px-0">
          <Button type="submit" disabled={inviteUser.isPending || form.formState.isSubmitting}>
            {inviteUser.isPending || form.formState.isSubmitting ? "Sending invitation..." : "Send invitation"}
          </Button>
          <SheetClose asChild>
            <Button type="button" variant="outline">
              Cancel
            </Button>
          </SheetClose>
        </SheetFooter>
      </form>
    </Form>
  );
}

function UserDetailsSheet({ user }: { user: ManagedUser }) {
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
              <Button asChild variant="default">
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

export function UserDetailsPage() {
  const { id } = useParams({ from: "/dashboard/settings/users/$id" });
  const { data, isLoading, isError } = useGetRequest<Omit<ManagedUser, "number">>(`users/${id}`, `user-${id}`, {
    id
  });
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

export function EditUserPage() {
  const { id } = useParams({ from: "/dashboard/settings/users/edit/$id" });
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data, isLoading, isError } = useGetRequest<Omit<ManagedUser, "number">>(`users/${id}`, `user-${id}`, {
    id
  });
  const updateUser = usePatchRequest<UpdateManagedUserPayload>({ url: `users/${id}`, queryKey: `user-${id}` });
  const user = data?.data;

  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const payload: UpdateManagedUserPayload = {
      first_name: String(formData.get("first_name") ?? "").trim(),
      other_name: String(formData.get("other_name") ?? "").trim(),
      email: String(formData.get("email") ?? "").trim(),
      phone: String(formData.get("phone") ?? "").trim(),
      role: formData.get("role") === "ADMIN" ? "ADMIN" : "STAFF",
      status: statuses.some(({ value }) => value === formData.get("status"))
        ? (formData.get("status") as ManagedUserStatus)
        : "INACTIVE"
    };
    void saveUser(payload);
  }

  async function saveUser(payload: UpdateManagedUserPayload) {
    try {
      await updateUser.mutateAsync(payload);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["users"] }),
        queryClient.invalidateQueries({ queryKey: [`user-${id}`] })
      ]);
      notifySuccess("User updated");
      await navigate({ to: "/dashboard/settings/users" });
    } catch (error) {
      notifyError(error instanceof Error ? error.message : "User could not be updated");
    }
  }

  if (isLoading) return <p className="text-muted-foreground text-sm">Loading user...</p>;
  if (isError || !user) return <p className="text-destructive text-sm">Could not load this user.</p>;

  return (
    <section className="max-w-3xl space-y-5">
      <header>
        <h1 className="text-xl font-semibold">Edit user</h1>
      </header>
      <form className="grid gap-4 sm:grid-cols-2" onSubmit={submit}>
        <div className="space-y-1.5">
          <Label htmlFor="user-first-name">First name</Label>
          <Input id="user-first-name" name="first_name" required defaultValue={user.first_name} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="user-last-name">Last name</Label>
          <Input id="user-last-name" name="other_name" required defaultValue={user.other_name} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="user-email">Email</Label>
          <Input id="user-email" name="email" type="email" readOnly defaultValue={user.email} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="user-phone">Telephone</Label>
          <Input id="user-phone" name="phone" type="tel" defaultValue={user.phone} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="user-role">Role</Label>
          <Select name="role" defaultValue={user.role}>
            <SelectTrigger id="user-role" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {roles.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="user-status">Status</Label>
          <Select name="status" defaultValue={user.status}>
            <SelectTrigger id="user-status" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {statuses.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex gap-2 sm:col-span-2">
          <Button type="submit" disabled={updateUser.isPending}>
            {updateUser.isPending ? "Saving..." : "Save changes"}
          </Button>
          <Button type="button" variant="outline" onClick={() => navigate({ to: "/dashboard/settings/users" })}>
            Cancel
          </Button>
        </div>
      </form>
    </section>
  );
}

function roleLabel(role: ManagedUserRole) {
  return roles.find((item) => item.value === role)?.label ?? role;
}

function statusLabel(status: ManagedUserStatus) {
  return statuses.find((item) => item.value === status)?.label ?? status;
}
