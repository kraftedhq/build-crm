import { type SubmitEvent, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { Eye, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { DataPagination } from "@/components/data-pagination";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import useGetRequest from "@/hooks/use-get-request";
import { notifyError, notifySuccess } from "@/lib/utils";
import { deleteApi } from "@/services/api-service";
import type { MaterialPrice } from "@/types";

const PAGE_SIZE = 20;

export function MaterialPricesPage() {
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const url = searchTerm
    ? `material-prices/search?query=${encodeURIComponent(searchTerm)}`
    : `material-prices?page=${page}&limit=${PAGE_SIZE}`;
  const { data, isError, isLoading } = useGetRequest<MaterialPrice[]>(url, "material-prices", { page, searchTerm });
  const queryClient = useQueryClient();
  const deleteMaterialPrice = useMutation({
    mutationFn: (number: string) => deleteApi(`material-prices/${number}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["material-prices"] })
  });
  const materials = data?.data ?? [];

  function submitSearch(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setPage(1);
    setSearchTerm(searchInput.trim());
  }

  async function removeMaterial(number: string) {
    if (!window.confirm("Delete this material price? This action cannot be undone.")) return;
    try {
      await deleteMaterialPrice.mutateAsync(number);
      notifySuccess("Material price deleted");
    } catch {
      notifyError("Material price could not be deleted");
    }
  }

  return (
    <section className="space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold">Material Prices</h1>
          <p className="text-muted-foreground mt-1 text-sm">Materials and current unit costs</p>
        </div>
        <Button asChild>
          <Link to="/dashboard/material-prices/create">
            <Plus aria-hidden="true" />
            Add material
          </Link>
        </Button>
      </header>

      <form className="flex w-full max-w-md gap-2" onSubmit={submitSearch}>
        <Input
          aria-label="Search materials"
          placeholder="Search materials"
          value={searchInput}
          onChange={(event) => setSearchInput(event.target.value)}
        />
        <Button type="submit" variant="outline" aria-label="Search">
          <Search aria-hidden="true" />
        </Button>
      </form>

      <div className="bg-background overflow-hidden rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Unit cost</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading && (
              <TableRow>
                <TableCell colSpan={3} className="text-muted-foreground h-24 text-center">
                  Loading materials...
                </TableCell>
              </TableRow>
            )}
            {isError && (
              <TableRow>
                <TableCell colSpan={3} className="text-destructive h-24 text-center">
                  Could not load materials.
                </TableCell>
              </TableRow>
            )}
            {!isLoading && !isError && materials.length === 0 && (
              <TableRow>
                <TableCell colSpan={3} className="text-muted-foreground h-24 text-center">
                  No materials found.
                </TableCell>
              </TableRow>
            )}
            {!isError &&
              materials.map((material) => (
                <TableRow key={material.number}>
                  <TableCell className="font-medium">{material.name}</TableCell>
                  <TableCell>
                    {new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" }).format(material.unit_cost)}
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-1">
                      <Button asChild size="icon-sm" variant="ghost" aria-label={`View ${material.name}`}>
                        <Link to="/dashboard/material-prices/$number" params={{ number: material.number }}>
                          <Eye aria-hidden="true" />
                        </Link>
                      </Button>
                      <Button asChild size="icon-sm" variant="ghost" aria-label={`Edit ${material.name}`}>
                        <Link to="/dashboard/material-prices/edit/$number" params={{ number: material.number }}>
                          <Pencil aria-hidden="true" />
                        </Link>
                      </Button>
                      <Button
                        size="icon-sm"
                        variant="ghost"
                        aria-label={`Delete ${material.name}`}
                        disabled={deleteMaterialPrice.isPending}
                        onClick={() => removeMaterial(material.number)}>
                        <Trash2 aria-hidden="true" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
          </TableBody>
        </Table>
      </div>

      <DataPagination
        page={page}
        pageSize={PAGE_SIZE}
        totalCount={data?.total ?? materials.length}
        itemLabel="materials"
        disabled={Boolean(searchTerm)}
        onPageChange={setPage}
      />
    </section>
  );
}
