import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { useNavigate, useParams } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import useGetRequest from "@/hooks/use-get-request";
import usePatchRequest from "@/hooks/use-patch-request";
import { updateManagedUserSchema } from "@/lib/form-schemas";
import { notifyError, notifySuccess } from "@/lib/utils";
import type { ManagedUser, UpdateManagedUserPayload } from "@/types";
import { roles, statuses } from "./user-management-options";

type EditUserInput = z.input<typeof updateManagedUserSchema>;
type EditUserValues = z.output<typeof updateManagedUserSchema>;

export function EditUserPage() {
  const { id } = useParams({ from: "/dashboard/settings/users/edit/$id" });
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data, isLoading, isError } = useGetRequest<Omit<ManagedUser, "number">>(`users/${id}`, `user-${id}`, { id });
  const updateUser = usePatchRequest<UpdateManagedUserPayload>({ url: `users/${id}`, queryKey: `user-${id}` });
  const user = data?.data;
  const form = useForm<EditUserInput, unknown, EditUserValues>({
    resolver: zodResolver(updateManagedUserSchema),
    defaultValues: { first_name: "", other_name: "", email: "", phone: "", role: "STAFF", status: "PENDING" }
  });

  useEffect(() => {
    if (user)
      form.reset({
        first_name: user.first_name,
        other_name: user.other_name,
        email: user.email,
        phone: user.phone ?? "",
        role: user.role,
        status: user.status
      });
  }, [user, form]);

  async function submit(payload: EditUserValues) {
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
      <Form {...form}>
        <form noValidate onSubmit={form.handleSubmit(submit)} className="grid gap-4 sm:grid-cols-2">
          {(
            [
              ["first_name", "First name", "text", "given-name"],
              ["other_name", "Last name", "text", "family-name"],
              ["email", "Email", "email", "email"],
              ["phone", "Telephone", "tel", "tel"]
            ] as const
          ).map(([name, label, type, autoComplete]) => (
            <FormField
              key={name}
              control={form.control}
              name={name}
              render={({ field }) => (
                <FormItem className="space-y-1.5">
                  <FormLabel>{label}</FormLabel>
                  <FormControl>
                    <Input {...field} type={type} autoComplete={autoComplete} readOnly={name === "email"} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          ))}
          <FormField
            control={form.control}
            name="role"
            render={({ field }) => (
              <FormItem className="space-y-1.5">
                <FormLabel>Role</FormLabel>
                <FormControl>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger className="w-full">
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
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="status"
            render={({ field }) => (
              <FormItem className="space-y-1.5">
                <FormLabel>Status</FormLabel>
                <FormControl>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger className="w-full">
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
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <div className="flex gap-2 sm:col-span-2">
            <Button type="submit" disabled={updateUser.isPending}>
              {updateUser.isPending ? "Saving..." : "Save changes"}
            </Button>
            <Button type="button" variant="outline" onClick={() => void navigate({ to: "/dashboard/settings/users" })}>
              Cancel
            </Button>
          </div>
        </form>
      </Form>
    </section>
  );
}
