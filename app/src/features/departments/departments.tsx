import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import { useConfirmDialog } from "@/components/confirm-dialog";
import { DataPagination } from "@/components/data-pagination";
import { FeatureLayout } from "@/components/layouts/feature-layout";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { Input } from "@/components/ui/input";
import { DepartmentDetailsSheet } from "@/features/departments/department-details-sheet";
import useGetRequest from "@/hooks/use-get-request";
import { notifyError, notifySuccess } from "@/lib/utils";
import { deleteApi } from "@/services/api-service";
import type { Department } from "@/types";

const PAGE_SIZE = 20;

export function DepartmentsPage() {
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const url = `departments?page=${page}&per_page=${PAGE_SIZE}&search=${encodeURIComponent(searchTerm)}`;
  const { data, isLoading, isError } = useGetRequest<Department[]>(url, "departments", {
    page,
    searchTerm,
    queryKey: "departments"
  });
  const queryClient = useQueryClient();
  const confirmDialog = useConfirmDialog();
  const deleteDepartment = useMutation({
    mutationFn: (id: string) => deleteApi(`departments/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["departments"] })
  });
  const departments = data?.data ?? [];
  const totalCount = data?.total ?? departments.length;

  function submitSearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPage(1);
    setSearchTerm(searchInput.trim());
  }

  async function removeDepartment(department: Department) {
    const confirmed = await confirmDialog({
      title: "Delete department",
      description: `Delete the ${department.name} department? Personnel assigned to it will no longer be linked to this department.`
    });
    if (!confirmed) return;

    try {
      await deleteDepartment.mutateAsync(department.id);
      notifySuccess("Department deleted");
    } catch {
      notifyError("Department could not be deleted");
    }
  }

  return (
    <FeatureLayout
      icon="departments"
      title="Departments"
      description="Organize personnel into departments and assign department heads."
      action={
        <Button asChild>
          <Link to="/dashboard/departments/create-new">
            <Plus aria-hidden="true" />
            Add department
          </Link>
        </Button>
      }>
      <form className="flex w-full max-w-md gap-2" onSubmit={submitSearch}>
        <Input
          aria-label="Search departments"
          placeholder="Search department names"
          value={searchInput}
          onChange={(event) => setSearchInput(event.target.value)}
        />
        <Button type="submit" variant="outline" aria-label="Search departments">
          <Search aria-hidden="true" />
        </Button>
      </form>
      <div className="bg-background overflow-hidden">
        <DataTable
          data={departments}
          isLoading={isLoading}
          isError={isError}
          loadingMessage="Loading departments..."
          errorMessage="Could not load departments."
          emptyMessage="No departments yet. Add a department to organize personnel."
          columns={[
            { header: "Department", accessor: "name", cell: (department) => department.name },
            {
              header: "Department head",
              accessor: "head",
              cell: (department) => department.head?.name || "Unassigned"
            },
            {
              header: "Personnel",
              accessor: "personnel_count",
              cell: (department) => department.personnel_count
            },
            {
              header: <span className="block text-right">Actions</span>,
              className: "text-right",
              cell: (department) => (
                <div className="flex justify-end gap-1">
                  <DepartmentDetailsSheet department={department} />
                  <Button asChild size="icon-sm" variant="ghost" aria-label={`Edit ${department.name}`}>
                    <Link to="/dashboard/departments/edit/$id" params={{ id: department.id }}>
                      <Pencil aria-hidden="true" />
                    </Link>
                  </Button>
                  <Button
                    size="icon-sm"
                    variant="ghost"
                    aria-label={`Delete ${department.name}`}
                    disabled={deleteDepartment.isPending}
                    onClick={() => removeDepartment(department)}>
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
        totalCount={totalCount}
        itemLabel="departments"
        onPageChange={setPage}
      />
    </FeatureLayout>
  );
}
