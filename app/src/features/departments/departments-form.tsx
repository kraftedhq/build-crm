import { type ReactNode, useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { useNavigate, useParams } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { FeatureLayout } from "@/components/layouts/feature-layout";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import useGetRequest from "@/hooks/use-get-request";
import usePatchRequest from "@/hooks/use-patch-request";
import usePostRequest from "@/hooks/use-post-request";
import { notifyError, notifySuccess } from "@/lib/utils";
import type { Department, DepartmentPayload, Personnel } from "@/types";

const UNASSIGNED_HEAD = "__unassigned__";

const departmentSchema = z.object({
  name: z.string().trim().min(1, "Department name is required.").max(255, "Use 255 characters or fewer."),
  status: z.enum(["active", "inactive"]),
  description: z.string().trim(),
  headed_by: z.string().transform((value) => (value === UNASSIGNED_HEAD ? null : value))
});

type DepartmentFormInput = z.input<typeof departmentSchema>;
type DepartmentFormOutput = z.output<typeof departmentSchema>;

export function DepartmentFormPage({
  id,
  inDialog = false,
  onCancel,
  onCreated
}: {
  id?: string;
  inDialog?: boolean;
  onCancel?: () => void;
  onCreated?: (department?: Department) => void;
}) {
  const editing = Boolean(id);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data, isLoading, isError } = useGetRequest<Department>(id ? `departments/${id}` : "", `department-${id}`, {
    id,
    enabled: editing,
    queryKey: "department"
  });
  const {
    data: personnelData,
    isLoading: personnelLoading,
    isError: personnelError
  } = useGetRequest<Personnel[]>("personnel?per_page=100", "department-personnel-options", { queryKey: "personnel" });
  const createDepartment = usePostRequest({ url: "departments", queryKey: "departments" });
  const updateDepartment = usePatchRequest<DepartmentPayload>({ url: `departments/${id}`, queryKey: "departments" });
  const personnel = personnelData?.data ?? [];

  const form = useForm<DepartmentFormInput, unknown, DepartmentFormOutput>({
    resolver: zodResolver(departmentSchema),
    defaultValues: {
      name: "",
      status: "active",
      description: "",
      headed_by: UNASSIGNED_HEAD
    }
  });

  useEffect(() => {
    if (data?.data) {
      form.reset({
        name: data.data.name ?? "",
        status: data.data.status ?? "active",
        description: data.data.description ?? "",
        headed_by: data.data.headed_by ?? UNASSIGNED_HEAD
      });
    }
  }, [data, form]);

  async function submit(payload: DepartmentFormOutput) {
    const departmentPayload: DepartmentPayload = payload;
    try {
      if (id) {
        await updateDepartment.mutateAsync(departmentPayload);
        await queryClient.invalidateQueries({ queryKey: [`department-${id}`] });
        notifySuccess("Department updated");
      } else {
        const response = await createDepartment.mutateAsync(departmentPayload);
        onCreated?.((response as { department?: Department } | undefined)?.department);
        notifySuccess("Department created");
      }
      form.reset();
    } catch (error) {
      notifyError(error instanceof Error ? error.message : "Department could not be saved");
    }
  }

  if (editing && isLoading) return <p className="text-muted-foreground text-sm">Loading department...</p>;
  if (editing && (isError || !data?.data))
    return <p className="text-destructive text-sm">Could not load this department.</p>;

  const departmentForm = (
    <Form {...form}>
      <form noValidate onSubmit={form.handleSubmit(submit)}>
        <section>
          <div className="grid gap-5">
            <FormField<DepartmentFormInput, "name", DepartmentFormOutput>
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem className="space-y-1.5">
                  <FormLabel>
                    Name <span className="text-destructive">*</span>
                  </FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="e.g. Operations" maxLength={255} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField<DepartmentFormInput, "status", DepartmentFormOutput>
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
                        <SelectItem value="active">Active</SelectItem>
                        <SelectItem value="inactive">Inactive</SelectItem>
                      </SelectContent>
                    </Select>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField<DepartmentFormInput, "description", DepartmentFormOutput>
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem className="space-y-1.5">
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea {...field} placeholder="Describe this department's remit." />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField<DepartmentFormInput, "headed_by", DepartmentFormOutput>
              control={form.control}
              name="headed_by"
              render={({ field }) => (
                <FormItem className="space-y-1.5">
                  <FormLabel>Department head</FormLabel>
                  <FormControl>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Choose a department head" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value={UNASSIGNED_HEAD}>Unassigned</SelectItem>
                        {personnel.map((person) => (
                          <SelectItem key={person.id} value={person.id}>
                            {person.name}
                            {person.job_title ? ` · ${person.job_title}` : ""}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormControl>
                  <FormMessage />
                  {personnelLoading && <p className="text-muted-foreground text-xs">Loading personnel...</p>}
                  {personnelError && <p className="text-destructive text-xs">Could not load personnel options.</p>}
                </FormItem>
              )}
            />
          </div>
        </section>
        {inDialog ? (
          <DialogFooter className="pt-5">
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancel
            </Button>
            <Button type="submit" disabled={form.formState.isSubmitting}>
              Create department
            </Button>
          </DialogFooter>
        ) : (
          <div className="flex flex-col-reverse gap-2 px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
            <Button type="button" variant="outline" onClick={() => navigate({ to: "/dashboard/departments" })}>
              Cancel
            </Button>
            <Button type="submit" disabled={form.formState.isSubmitting}>
              Save changes
            </Button>
          </div>
        )}
      </form>
    </Form>
  );

  if (inDialog) return departmentForm;

  return (
    <FeatureLayout
      icon="departments"
      title="Edit department"
      description="Update the department details and head."
      className="max-w-3xl space-y-5">
      {departmentForm}
    </FeatureLayout>
  );
}

export function DepartmentCreateDialog({
  trigger,
  onCreated
}: {
  trigger?: ReactNode;
  onCreated?: (department?: Department) => void;
}) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger ?? (
          <Button type="button">
            <Plus aria-hidden="true" />
            New
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Add department</DialogTitle>
          <DialogDescription>Create a department and optionally assign its head.</DialogDescription>
        </DialogHeader>
        {open && (
          <DepartmentFormPage
            inDialog
            onCancel={() => setOpen(false)}
            onCreated={(department) => {
              onCreated?.(department);
              setOpen(false);
            }}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

export function DepartmentEditPage() {
  const { id } = useParams({ from: "/dashboard/departments/edit/$id" });
  return <DepartmentFormPage id={id} />;
}
