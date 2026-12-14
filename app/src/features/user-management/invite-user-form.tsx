import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { SheetClose, SheetFooter } from "@/components/ui/sheet";
import usePostRequest from "@/hooks/use-post-request";
import { inviteUserSchema } from "@/lib/form-schemas";
import { notifyError, notifySuccess } from "@/lib/utils";
import type { InviteUserPayload } from "@/types";
import { roles } from "./user-management-options";

type InviteUserInput = z.input<typeof inviteUserSchema>;
type InviteUserValues = z.output<typeof inviteUserSchema>;

export function InviteUserForm({ onInvited }: { onInvited: () => void }) {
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
      <form noValidate onSubmit={form.handleSubmit(submit)} className="flex flex-1 flex-col gap-5 px-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            control={form.control}
            name="first_name"
            render={({ field }) => (
              <FormItem className="space-y-1.5">
                <FormLabel>First name *</FormLabel>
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
              <FormItem className="space-y-1.5">
                <FormLabel>Last name *</FormLabel>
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
              <FormItem className="space-y-1.5 sm:col-span-2">
                <FormLabel>Email *</FormLabel>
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
              <FormItem className="space-y-1.5 sm:col-span-2">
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
              <FormItem className="space-y-1.5 sm:col-span-2">
                <FormLabel>Role *</FormLabel>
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
        </div>
        <SheetFooter className="px-0">
          <Button type="submit" disabled={inviteUser.isPending}>
            {inviteUser.isPending ? "Sending invitation..." : "Send invitation"}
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
