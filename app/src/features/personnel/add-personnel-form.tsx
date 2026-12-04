import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { useNavigate, useParams } from "@tanstack/react-router";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { FeatureLayout } from "@/components/layouts/feature-layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import useGetRequest from "@/hooks/use-get-request";
import usePatchRequest from "@/hooks/use-patch-request";
import usePostRequest from "@/hooks/use-post-request";
import { personnelSchema } from "@/lib/form-schemas";
import { notifyError, notifySuccess } from "@/lib/utils";
import type { Personnel, PersonnelPayload } from "@/types";

export function AddPersonnelForm({ number }: { number?: string }) {
  const editing = Boolean(number);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data, isLoading, isError } = useGetRequest<Personnel>(
    number ? `personnel/${number}` : "",
    `personnel-${number}`,
    { number, enabled: editing, responseKey: "personnel" }
  );
  const createPerson = usePostRequest({ url: "personnel", queryKey: "personnel" });
  const updatePerson = usePatchRequest<PersonnelPayload>({ url: `personnel/${number}`, queryKey: "personnel" });

  const form = useForm<z.input<typeof personnelSchema>, unknown, z.output<typeof personnelSchema>>({
    resolver: zodResolver(personnelSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      gender: "",
      role: "",
      job_title: "",
      department: "",
      address: "",
      status: "ACTIVE",
      notes: ""
    }
  });

  useEffect(() => {
    if (data?.data)
      form.reset({
        name: data.data.name ?? "",
        email: data.data.email ?? "",
        phone: data.data.phone ?? "",
        gender: data.data.gender ?? "",
        role: data.data.role ?? "",
        job_title: data.data.job_title ?? "",
        department: data.data.department ?? "",
        address: data.data.address ?? "",
        status: data.data.status === "INACTIVE" ? "INACTIVE" : "ACTIVE",
        notes: data.data.notes ?? ""
      });
  }, [data, form]);

  async function submit(payload: z.output<typeof personnelSchema>) {
    await savePerson(payload);
  }

  async function savePerson(payload: PersonnelPayload) {
    try {
      if (number) {
        await updatePerson.mutateAsync(payload);
        await queryClient.invalidateQueries({ queryKey: [`personnel-${number}`] });
        notifySuccess("Personnel updated");
        form.reset(payload);
      } else {
        await createPerson.mutateAsync(payload);
        notifySuccess("Personnel created");
        form.reset();
      }
    } catch (error) {
      notifyError(error instanceof Error ? error.message : "Personnel could not be saved");
    }
  }

  if (editing && isLoading) return <p className="text-muted-foreground text-sm">Loading personnel...</p>;
  if (editing && (isError || !data?.data))
    return <p className="text-destructive text-sm">Could not load this personnel record.</p>;

  return (
    <FeatureLayout title={editing ? "Edit personnel" : "Add personnel"} className="max-w-3xl space-y-5">
      <form
        key={number ?? "new-personnel"}
        noValidate
        className="grid gap-4 sm:grid-cols-2"
        onSubmit={form.handleSubmit(submit)}>
        <div className="space-y-1.5">
          <Label htmlFor="name">
            Name <span className="text-destructive">*</span>
          </Label>
          <Controller
            name="name"
            control={form.control}
            render={({ field }) => (
              <Input
                id="name"
                {...field}
                aria-invalid={Boolean(form.formState.errors.name)}
                aria-describedby={form.formState.errors.name ? "name-error" : undefined}
                maxLength={255}
              />
            )}
          />
          {form.formState.errors.name && (
            <p id="name-error" role="alert" className="text-destructive text-xs">
              {form.formState.errors.name.message}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="email">Email</Label>
          <Controller
            name="email"
            control={form.control}
            render={({ field }) => (
              <Input
                id="email"
                {...field}
                type="email"
                aria-invalid={Boolean(form.formState.errors.email)}
                aria-describedby={form.formState.errors.email ? "email-error" : undefined}
              />
            )}
          />
          {form.formState.errors.email && (
            <p id="email-error" role="alert" className="text-destructive text-xs">
              {form.formState.errors.email.message}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="phone">Phone</Label>
          <Controller name="phone" control={form.control} render={({ field }) => <Input id="phone" {...field} />} />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="job_title">Job title</Label>
          <Controller
            name="job_title"
            control={form.control}
            render={({ field }) => <Input id="job_title" {...field} />}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="department">Department</Label>
          <Controller
            name="department"
            control={form.control}
            render={({ field }) => <Input id="department" {...field} />}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="role">Role</Label>
          <Controller name="role" control={form.control} render={({ field }) => <Input id="role" {...field} />} />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="status">Status</Label>
          <Controller
            name="status"
            control={form.control}
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger id="status" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ACTIVE">Active</SelectItem>
                  <SelectItem value="INACTIVE">Inactive</SelectItem>
                </SelectContent>
              </Select>
            )}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="address">Address</Label>
          <Controller name="address" control={form.control} render={({ field }) => <Input id="address" {...field} />} />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="gender">Gender</Label>
          <Controller
            name="gender"
            control={form.control}
            render={({ field }) => (
              <Select value={field.value || ""} onValueChange={field.onChange}>
                <SelectTrigger id="gender" className="w-full">
                  <SelectValue placeholder="Select gender" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="MALE">Male</SelectItem>
                  <SelectItem value="FEMALE">Female</SelectItem>
                  <SelectItem value="NON_BINARY">Non-binary</SelectItem>
                  <SelectItem value="OTHER">Other</SelectItem>
                  <SelectItem value="PREFER_NOT_TO_SAY">Prefer not to say</SelectItem>
                </SelectContent>
              </Select>
            )}
          />
        </div>

        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="notes">Notes</Label>
          <Controller
            name="notes"
            control={form.control}
            render={({ field }) => (
              <textarea
                id="notes"
                {...field}
                className="border-input bg-background min-h-24 w-full rounded-md border px-3 py-2 text-sm"
              />
            )}
          />
        </div>

        <div className="flex gap-2 sm:col-span-2">
          <Button type="submit" disabled={form.formState.isSubmitting}>
            {editing ? "Save changes" : "Create personnel"}
          </Button>
          <Button type="button" variant="outline" onClick={() => navigate({ to: "/dashboard/personnel" })}>
            Cancel
          </Button>
        </div>
      </form>
    </FeatureLayout>
  );
}

export function PersonnelEditPage() {
  const { id } = useParams({ from: "/dashboard/personnel/edit/$id" });
  return <AddPersonnelForm number={id} />;
}
