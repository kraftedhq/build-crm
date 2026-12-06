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
import { PERSONNEL_GENDER_OPTIONS, type Personnel, type PersonnelPayload } from "@/types";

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
    <FeatureLayout
      icon="personnel"
      title={editing ? "Edit personnel" : "Add personnel"}
      description={
        editing
          ? "Update the person's employment and contact information."
          : "Create a personnel record for work activity assignments."
      }
      className="max-w-5xl space-y-5">
      <form key={number ?? "new-personnel"} noValidate onSubmit={form.handleSubmit(submit)}>
        <div className="6 grid gap-5 sm:grid-cols-2">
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
                  placeholder="Enter full name"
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
                  placeholder="name@company.com"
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
            <Controller
              name="phone"
              control={form.control}
              render={({ field }) => <Input id="phone" {...field} placeholder="Enter phone number" />}
            />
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
                    {PERSONNEL_GENDER_OPTIONS.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="job_title">Job title</Label>
            <Controller
              name="job_title"
              control={form.control}
              render={({ field }) => <Input id="job_title" {...field} placeholder="Enter job title" />}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="department">Department</Label>
            <Controller
              name="department"
              control={form.control}
              render={({ field }) => <Input id="department" {...field} placeholder="Enter department" />}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="role">Role</Label>
            <Controller
              name="role"
              control={form.control}
              render={({ field }) => <Input id="role" {...field} placeholder="Enter system role" />}
            />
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
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="address">Address</Label>
            <Controller
              name="address"
              control={form.control}
              render={({ field }) => <Input id="address" {...field} placeholder="Enter address" />}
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
                  placeholder="Add any relevant information"
                  className="border-input focus-visible:border-ring focus-visible:ring-ring/50 min-h-28 w-full resize-y rounded-md border bg-transparent px-3 py-2 text-sm shadow-xs transition-[color,box-shadow] outline-none focus-visible:ring-[3px]"
                />
              )}
            />
          </div>
        </div>

        <div className="bg-muted/20 flex flex-col-reverse gap-2 px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
          <Button type="button" variant="outline" onClick={() => navigate({ to: "/dashboard/personnel" })}>
            Cancel
          </Button>
          <Button type="submit" disabled={form.formState.isSubmitting}>
            {editing ? "Save changes" : "Create personnel"}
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
