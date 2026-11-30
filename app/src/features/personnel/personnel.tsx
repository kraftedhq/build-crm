import type { SubmitEvent } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate, useParams } from "@tanstack/react-router";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import useGetRequest from "@/hooks/use-get-request";
import usePatchRequest from "@/hooks/use-patch-request";
import usePostRequest from "@/hooks/use-post-request";
import { notifyError, notifySuccess } from "@/lib/utils";
import { deleteApi } from "@/services/api-service";
import type { Personnel, PersonnelPayload, PersonnelStatus } from "@/types";

export function PersonnelPage() {
  const { data, isLoading, isError } = useGetRequest<Personnel[]>("personnel", "personnel");
  const queryClient = useQueryClient();
  const deletePerson = useMutation({
    mutationFn: (number: string) => deleteApi(`personnel/${number}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["personnel"] })
  });
  const people = data?.data ?? [];

  async function removePerson(person: Personnel) {
    if (!window.confirm(`Delete personnel record for "${person.name}"?`)) return;
    try {
      await deletePerson.mutateAsync(person.number);
      notifySuccess("Personnel record deleted");
    } catch {
      notifyError("Personnel could not be deleted");
    }
  }

  return (
    <section className="space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold">Personnel</h1>
          <p className="text-muted-foreground mt-1 text-sm">People available for work activity assignments.</p>
        </div>
        <Button asChild>
          <Link to="/dashboard/personnel/create-new">
            <Plus aria-hidden="true" />
            Add personnel
          </Link>
        </Button>
      </header>
      <div className="bg-background overflow-hidden">
        <DataTable
          data={people}
          isLoading={isLoading}
          isError={isError}
          loadingMessage="Loading personnel..."
          errorMessage="Could not load personnel."
          emptyMessage="No personnel found. Add people to assign them to work activities."
          columns={[
            { header: "Name", accessor: "name", cell: (person) => person.name },
            { header: "Job title", accessor: "job_title", cell: (person) => person.job_title || "—" },
            { header: "Phone", accessor: "phone", cell: (person) => person.phone || "—" },
            { header: "Email", accessor: "email", cell: (person) => person.email || "—" },
            {
              header: "Status",
              accessor: "status",
              cell: (person) => (
                <span className={person.status === "ACTIVE" ? "text-emerald-700" : "text-muted-foreground"}>
                  {person.status === "ACTIVE" ? "Active" : "Inactive"}
                </span>
              )
            },
            {
              header: <span className="block text-right">Actions</span>,
              className: "text-right",
              cell: (person) => (
                <div className="flex justify-end gap-1">
                  <Button asChild size="icon-sm" variant="ghost" aria-label={`Edit ${person.name}`}>
                    <Link to="/dashboard/personnel/edit/$number" params={{ number: person.number }}>
                      <Pencil aria-hidden="true" />
                    </Link>
                  </Button>
                  <Button
                    size="icon-sm"
                    variant="ghost"
                    aria-label={`Delete ${person.name}`}
                    disabled={deletePerson.isPending}
                    onClick={() => removePerson(person)}>
                    <Trash2 aria-hidden="true" />
                  </Button>
                </div>
              )
            }
          ]}
        />
      </div>
      <p className="text-muted-foreground text-sm">{data?.total ?? people.length} people</p>
    </section>
  );
}

export function PersonnelFormPage({ number }: { number?: string }) {
  const editing = Boolean(number);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data, isLoading, isError } = useGetRequest<Personnel>(
    number ? `personnel/${number}` : "",
    `personnel-${number}`,
    { number, enabled: editing }
  );
  const createPerson = usePostRequest({ url: "personnel", queryKey: "personnel" });
  const updatePerson = usePatchRequest<PersonnelPayload>({ url: `personnel/${number}`, queryKey: "personnel" });

  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const status: PersonnelStatus = formData.get("status") === "INACTIVE" ? "INACTIVE" : "ACTIVE";
    const payload: PersonnelPayload = {
      name: String(formData.get("name") ?? "").trim(),
      email: String(formData.get("email") ?? "").trim(),
      phone: String(formData.get("phone") ?? "").trim(),
      role: String(formData.get("role") ?? "").trim(),
      job_title: String(formData.get("job_title") ?? "").trim(),
      department: String(formData.get("department") ?? "").trim(),
      address: String(formData.get("address") ?? "").trim(),
      status,
      notes: String(formData.get("notes") ?? "").trim()
    };
    void savePerson(payload);
  }

  async function savePerson(payload: PersonnelPayload) {
    try {
      if (number) {
        await updatePerson.mutateAsync(payload);
        await queryClient.invalidateQueries({ queryKey: [`personnel-${number}`] });
        notifySuccess("Personnel updated");
      } else {
        await createPerson.mutateAsync(payload);
        notifySuccess("Personnel created");
      }
      await navigate({ to: "/dashboard/personnel" });
    } catch (error) {
      notifyError(error instanceof Error ? error.message : "Personnel could not be saved");
    }
  }

  if (editing && isLoading) return <p className="text-muted-foreground text-sm">Loading personnel...</p>;
  if (editing && (isError || !data?.data))
    return <p className="text-destructive text-sm">Could not load this personnel record.</p>;

  const person = data?.data;
  return (
    <section className="max-w-3xl space-y-5">
      <header>
        <h1 className="text-xl font-semibold">{editing ? "Edit personnel" : "Add personnel"}</h1>
      </header>
      <form key={number ?? "new-personnel"} className="grid gap-4 sm:grid-cols-2" onSubmit={submit}>
        <div className="space-y-1.5">
          <Label htmlFor="name">
            Name <span className="text-destructive">*</span>
          </Label>
          <Input id="name" name="name" required maxLength={255} defaultValue={person?.name ?? ""} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="email">Email</Label>
          <Input id="email" name="email" type="email" defaultValue={person?.email ?? ""} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="phone">Phone</Label>
          <Input id="phone" name="phone" defaultValue={person?.phone ?? ""} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="job_title">Job title</Label>
          <Input id="job_title" name="job_title" defaultValue={person?.job_title ?? ""} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="department">Department</Label>
          <Input id="department" name="department" defaultValue={person?.department ?? ""} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="role">Role</Label>
          <Input id="role" name="role" defaultValue={person?.role ?? ""} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="status">Status</Label>
          <Select name="status" defaultValue={person?.status ?? "ACTIVE"}>
            <SelectTrigger id="status" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ACTIVE">Active</SelectItem>
              <SelectItem value="INACTIVE">Inactive</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="address">Address</Label>
          <Input id="address" name="address" defaultValue={person?.address ?? ""} />
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="notes">Notes</Label>
          <textarea
            id="notes"
            name="notes"
            className="border-input bg-background min-h-24 w-full rounded-md border px-3 py-2 text-sm"
            defaultValue={person?.notes ?? ""}
          />
        </div>
        <div className="flex gap-2 sm:col-span-2">
          <Button type="submit" disabled={createPerson.isPending || updatePerson.isPending}>
            {editing ? "Save changes" : "Create personnel"}
          </Button>
          <Button type="button" variant="outline" onClick={() => navigate({ to: "/dashboard/personnel" })}>
            Cancel
          </Button>
        </div>
      </form>
    </section>
  );
}

export function PersonnelEditPage() {
  const { number } = useParams({ from: "/dashboard/personnel/edit/$number" });
  return <PersonnelFormPage number={number} />;
}
