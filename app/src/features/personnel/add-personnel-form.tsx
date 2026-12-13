import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { useNavigate, useParams } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { FeatureLayout } from "@/components/layouts/feature-layout";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DepartmentCreateDialog } from "@/features/departments/departments-form";
import { PersonnelTitleModal } from "@/features/personnel/personnel-title-modal";
import useGetRequest from "@/hooks/use-get-request";
import usePatchRequest from "@/hooks/use-patch-request";
import usePostRequest from "@/hooks/use-post-request";
import { personnelSchema } from "@/lib/form-schemas";
import { notifyError, notifySuccess } from "@/lib/utils";
import {
  type Department,
  PERSONNEL_GENDER_OPTIONS,
  PERSONNEL_STATUS_OPTIONS,
  type Personnel,
  type PersonnelPayload
} from "@/types";

type PersonnelFormInput = z.input<typeof personnelSchema>;
type PersonnelFormOutput = z.output<typeof personnelSchema>;

export function AddPersonnelForm({ number }: { number?: string }) {
  const editing = Boolean(number);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data, isLoading, isError } = useGetRequest<Personnel>(
    number ? `personnel/${number}` : "",
    `personnel-${number}`,
    { number, enabled: editing, queryKey: "personnel" }
  );
  const createPerson = usePostRequest({ url: "personnel", queryKey: "personnel" });
  const updatePerson = usePatchRequest<PersonnelPayload>({ url: `personnel/${number}`, queryKey: "personnel" });

  const form = useForm<PersonnelFormInput, unknown, PersonnelFormOutput>({
    resolver: zodResolver(personnelSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      gender: "",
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
        job_title: data.data.job_title ?? "",
        department: data.data.department ?? "",
        address: data.data.address ?? "",
        status: data.data.status ?? "ACTIVE",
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

  const {
    data: departmentData,
    isLoading: departmentsLoading,
    isError: departmentsError
  } = useGetRequest<Department[]>("departments?per_page=100", "personnel-department-options", {
    queryKey: "departments"
  });
  const departments = departmentData?.data ?? [];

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
      <Form {...form}>
        <form key={number ?? "new-personnel"} noValidate onSubmit={form.handleSubmit(submit)}>
          <div className="grid gap-5 sm:grid-cols-2">
            <FormField<PersonnelFormInput, "name", PersonnelFormOutput>
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem className="space-y-1.5">
                  <FormLabel>
                    Name <span className="text-destructive">*</span>
                  </FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="Enter full name" maxLength={255} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField<PersonnelFormInput, "email", PersonnelFormOutput>
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem className="space-y-1.5">
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input {...field} type="email" placeholder="name@company.com" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField<PersonnelFormInput, "phone", PersonnelFormOutput>
              control={form.control}
              name="phone"
              render={({ field }) => (
                <FormItem className="space-y-1.5">
                  <FormLabel>Phone</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="Enter phone number" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField<PersonnelFormInput, "gender", PersonnelFormOutput>
              control={form.control}
              name="gender"
              render={({ field }) => (
                <FormItem className="space-y-1.5">
                  <FormLabel>Gender</FormLabel>
                  <FormControl>
                    <Select value={field.value || ""} onValueChange={field.onChange}>
                      <SelectTrigger className="w-full">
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
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField<PersonnelFormInput, "job_title", PersonnelFormOutput>
              control={form.control}
              name="job_title"
              render={({ field }) => (
                <FormItem className="space-y-1.5">
                  <FormControl>
                    <PersonnelTitleModal value={field.value} onValueChange={field.onChange} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField<PersonnelFormInput, "department", PersonnelFormOutput>
              control={form.control}
              name="department"
              render={({ field }) => (
                <FormItem className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <FormLabel>Department</FormLabel>
                    <DepartmentCreateDialog
                      trigger={
                        <Button type="button" variant="link" className="h-auto p-0 text-xs">
                          <Plus aria-hidden="true" />
                          Add department
                        </Button>
                      }
                      onCreated={(department) => {
                        if (department) field.onChange(department.name);
                      }}
                    />
                  </div>
                  <FormControl>
                    <Select value={field.value || ""} onValueChange={field.onChange}>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select department" />
                      </SelectTrigger>
                      <SelectContent>
                        {!departmentsLoading &&
                          !departmentsError &&
                          departments.map((dept) => (
                            <SelectItem key={dept.id} value={dept.name}>
                              {dept.name}
                            </SelectItem>
                          ))}
                      </SelectContent>
                    </Select>
                  </FormControl>
                  <FormMessage />
                  {departmentsLoading && <p className="text-muted-foreground text-xs">Loading departments...</p>}
                  {departmentsError && <p className="text-destructive text-xs">Could not load departments.</p>}
                </FormItem>
              )}
            />

            {editing && (
              <FormField<PersonnelFormInput, "status", PersonnelFormOutput>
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
                          {PERSONNEL_STATUS_OPTIONS.map((option) => (
                            <SelectItem key={option.value} value={option.value}>
                              {option.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            <FormField<PersonnelFormInput, "address", PersonnelFormOutput>
              control={form.control}
              name="address"
              render={({ field }) => (
                <FormItem className="space-y-1.5 sm:col-span-2">
                  <FormLabel>Address</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="Enter address" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField<PersonnelFormInput, "notes", PersonnelFormOutput>
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem className="space-y-1.5 sm:col-span-2">
                  <FormLabel>Notes</FormLabel>
                  <FormControl>
                    <textarea
                      {...field}
                      placeholder="Add any relevant information"
                      className="border-input focus-visible:border-ring focus-visible:ring-ring/50 min-h-28 w-full resize-y rounded-md border bg-transparent px-3 py-2 text-sm shadow-xs transition-[color,box-shadow] outline-none focus-visible:ring-[3px]"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex flex-col-reverse gap-2 pt-1 sm:col-span-2 sm:flex-row sm:justify-end">
              <Button type="button" variant="outline" onClick={() => navigate({ to: "/dashboard/personnel" })}>
                Cancel
              </Button>
              <Button type="submit" disabled={form.formState.isSubmitting}>
                {editing ? "Save changes" : "Create personnel"}
              </Button>
            </div>
          </div>
        </form>
      </Form>
    </FeatureLayout>
  );
}

export function PersonnelEditPage() {
  const { id } = useParams({ from: "/dashboard/personnel/edit/$id" });
  return <AddPersonnelForm number={id} />;
}
