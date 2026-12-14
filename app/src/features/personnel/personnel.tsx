import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { DataPagination } from "@/components/data-pagination";
import { EntityPageActions, EntitySelectionActions } from "@/components/entity-list-actions";
import { FeatureLayout } from "@/components/layouts/feature-layout";
import { StatusFilter } from "@/components/status-filter";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import useGetRequest from "@/hooks/use-get-request";
import { notifySuccess } from "@/lib/utils";
import { PERSONNEL_GENDER_OPTIONS, PERSONNEL_STATUS_OPTIONS, type Personnel } from "@/types";

const PAGE_SIZE = 20;

const personnelStatusFilterOptions = [
  { value: "ALL", label: "All Personnel" },
  ...PERSONNEL_STATUS_OPTIONS.map((option) => ({ value: option.value, label: option.label }))
];

export function PersonnelPage() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("ALL");
  const navigate = useNavigate();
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
          errorMessage="Could not load person nel."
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
          onRowClick={(person) => navigate({ to: "/dashboard/personnel/$id", params: { id: person.id } })}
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
