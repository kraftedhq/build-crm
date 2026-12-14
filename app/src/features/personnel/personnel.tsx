import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate, useParams } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { DataPagination } from "@/components/data-pagination";
import { EntityPageActions, EntitySelectionActions } from "@/components/entity-list-actions";
import { FeatureLayout } from "@/components/layouts/feature-layout";
import { StatusFilter } from "@/components/status-filter";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PersonnelTitleModal } from "@/features/personnel/personnel-title-modal";
import useGetRequest from "@/hooks/use-get-request";
import usePatchRequest from "@/hooks/use-patch-request";
import usePostRequest from "@/hooks/use-post-request";
import { personnelSchema } from "@/lib/form-schemas";
import { notifyError, notifySuccess } from "@/lib/utils";
import { PERSONNEL_GENDER_OPTIONS, PERSONNEL_STATUS_OPTIONS, type Personnel, type PersonnelPayload } from "@/types";

const PAGE_SIZE = 20;

const personnelStatusFilterOptions = [
  { value: "ALL", label: "All Personnel" },
  ...PERSONNEL_STATUS_OPTIONS.map((option) => ({ value: option.value, label: option.label }))
];

export function PersonnelPage() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("ALL");
  const queryClient = useQueryClient();
  const url = `personnel?page=${page}&per_page=${PAGE_SIZE}`;
  const { data, isLoading, isError } = useGetRequest<Personnel[]>(url, "personnel", {
    page,
    status,
    queryKey: "personnel"
  });
  const people = (data?.data ?? []).filter((person) => status === "ALL" || person.status === status);

  function exportRows(rows: Personnel[], filename: string) {
    const escape = (value: unknown) => `"${String(value ?? "").replaceAll('"', '""')}"`;
    const csv = [
      ["No", "Name", "Job title", "Department", "Phone", "Gender", "Status"],
      ...rows.map((item) => [
        item.number,
        item.name,
        item.job_title,
        item.department,
        item.phone,
        item.gender,
        item.status
      ])
    ]
      .map((row) => row.map(escape).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <FeatureLayout
      icon="personnel"
      title={
        <StatusFilter
          value={status}
          options={personnelStatusFilterOptions}
          ariaLabel="Filter personnel by status"
          onValueChange={(value) => {
            setStatus(value);
            setPage(1);
          }}
        />
      }
      description="People available for work activity assignments."
      action={
        <EntityPageActions
          createAction={
            <Button asChild>
              <Link to="/dashboard/personnel/create-new">
                <Plus aria-hidden="true" />
                Add personnel
              </Link>
            </Button>
          }
          onExportAll={() => exportRows(people, "personnel.csv")}
          onRefresh={() => {
            void queryClient.invalidateQueries({ queryKey: ["personnel"] });
            notifySuccess("Personnel list refreshed");
          }}
        />
      }>
      <div className="bg-background overflow-hidden">
        <DataTable
          data={people}
          isLoading={isLoading}
          isError={isError}
          loadingMessage="Loading personnel..."
          errorMessage="Could not load personnel."
          emptyMessage="No personnel found. Add people to assign them to work activities."
          columns={[
            { header: "No", accessor: "number", cell: (person) => person.number },
            { header: "Name", accessor: "name", cell: (person) => person.name },
            { header: "Job title", accessor: "job_title", cell: (person) => person.job_title || "—" },
            { header: "Department", accessor: "department", cell: (person) => person.department || "—" },
            { header: "Phone", accessor: "phone", cell: (person) => person.phone || "—" },
            {
              header: "Gender",
              accessor: "gender",
              cell: (person) =>
                PERSONNEL_GENDER_OPTIONS.find((option) => option.value === person.gender)?.label ?? person.gender ?? "—"
            },
            {
              header: "Status",
              accessor: "status",
              cell: (person) => (
                <span className={person.status === "ACTIVE" ? "text-emerald-700" : "text-muted-foreground"}>
                  {PERSONNEL_STATUS_OPTIONS.find((option) => option.value === person.status)?.label ?? person.status}
                </span>
              )
            }
          ]}
          selectable
          selectionActions={(selectedRows, clearSelection) => (
            <EntitySelectionActions
              selectedRows={selectedRows}
              clearSelection={clearSelection}
              onExport={(rows) => exportRows(rows, "selected-personnel.csv")}
            />
          )}
        />
      </div>
      <DataPagination
        page={page}
        pageSize={PAGE_SIZE}
        totalCount={data?.total ?? people.length}
        itemLabel="people"
        onPageChange={setPage}
      />
    </FeatureLayout>
  );
}

export function PersonnelFormPage({ number }: { number?: string }) {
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

  const form = useForm<z.input<typeof personnelSchema>, unknown, z.output<typeof personnelSchema>>({
    resolver: zodResolver(personnelSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      job_title: "",
      department: "",
      address: "",
      status: "ACTIVE",
      notes: "",
      gender: ""
    }
  });

  useEffect(() => {
    if (data?.data)
      form.reset({
        name: data.data.name ?? "",
        email: data.data.email ?? "",
        phone: data.data.phone ?? "",
        job_title: data.data.job_title ?? "",
        department: data.data.department ?? "",
        address: data.data.address ?? "",
        status: data.data.status ?? "ACTIVE",
        notes: data.data.notes ?? "",
        gender: data.data.gender ?? ""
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
        <div className="bg-card overflow-hidden rounded-lg border">
          <section>
            <div className="border-b px-5 py-4 sm:px-6">
              <h2 className="text-sm font-semibold">Personal information</h2>
              <p className="text-muted-foreground mt-1 text-xs">Name and contact details for this person.</p>
            </div>
            <div className="grid gap-5 p-5 sm:grid-cols-2 sm:p-6">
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
          </section>

          <section className="border-t">
            <div className="border-b px-5 py-4 sm:px-6">
              <h2 className="text-sm font-semibold">Employment</h2>
              <p className="text-muted-foreground mt-1 text-xs">Job title and organizational details.</p>
            </div>
            <div className="grid gap-5 p-5 sm:grid-cols-2 sm:p-6">
              <div className="space-y-1.5">
                <Controller
                  name="job_title"
                  control={form.control}
                  render={({ field }) => (
                    <PersonnelTitleModal id="job_title" value={field.value} onValueChange={field.onChange} />
                  )}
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
                        {PERSONNEL_STATUS_OPTIONS.map((option) => (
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
          </section>

          <section className="border-t">
            <div className="border-b px-5 py-4 sm:px-6">
              <h2 className="text-sm font-semibold">Additional details</h2>
              <p className="text-muted-foreground mt-1 text-xs">Optional address and notes.</p>
            </div>
            <div className="grid gap-5 p-5 sm:grid-cols-2 sm:p-6">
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
          </section>

          <div className="bg-muted/20 flex flex-col-reverse gap-2 border-t px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
            <Button type="button" variant="outline" onClick={() => navigate({ to: "/dashboard/personnel" })}>
              Cancel
            </Button>
            <Button type="submit" disabled={form.formState.isSubmitting}>
              {editing ? "Save changes" : "Create personnel"}
            </Button>
          </div>
        </div>
      </form>
    </FeatureLayout>
  );
}

export function PersonnelEditPage() {
  const { id } = useParams({ from: "/dashboard/personnel/edit/$id" });
  return <PersonnelFormPage number={id} />;
}
