import { type ReactNode, useEffect, useMemo, useState } from "react";
import { type ColumnDef, createColumnHelper, tableFeatures, useTable } from "@tanstack/react-table";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useFeatureSearchValue } from "@/context/feature-search-context";

const tableFeaturesConfig = tableFeatures({});

export interface DataTableColumn<TData> {
  header: ReactNode;
  accessor?: keyof TData;
  cell?: (row: TData) => ReactNode;
  className?: string;
}

interface DataTableProps<TData extends object> {
  columns: DataTableColumn<TData>[];
  data: TData[];
  isLoading?: boolean;
  isError?: boolean;
  loadingMessage?: ReactNode;
  errorMessage?: ReactNode;
  emptyMessage?: ReactNode;
  selectable?: boolean;
  getRowId?: (row: TData) => string;
  onSelectionChange?: (rows: TData[]) => void;
  selectionActions?: (selectedRows: TData[], clearSelection: () => void) => ReactNode;
  onRowClick?: (row: TData) => void;
}

export function DataTable<TData extends object>({
  columns,
  data,
  isLoading = false,
  isError = false,
  loadingMessage = "Loading...",
  errorMessage = "Could not load data.",
  emptyMessage = "No results.",
  selectable = false,
  getRowId = (row) => String((row as { id?: string }).id ?? ""),
  onSelectionChange,
  selectionActions,
  onRowClick
}: DataTableProps<TData>) {
  const [selectedRowIds, setSelectedRowIds] = useState<Set<string>>(new Set());
  const featureSearch = useFeatureSearchValue();
  const filteredData = useMemo(() => {
    const term = featureSearch?.value.trim().toLowerCase();
    if (!term) return data;

    return data.filter((row) =>
      JSON.stringify(row, (_key, value) => (typeof value === "object" && value !== null ? value : String(value ?? "")))
        .toLowerCase()
        .includes(term)
    );
  }, [data, featureSearch?.value]);
  const tanStackColumns = useMemo(() => {
    const columnHelper = createColumnHelper<typeof tableFeaturesConfig, TData>();

    return columns.map((column, index) =>
      columnHelper.display({
        id: String(column.accessor ?? `column-${index}`),
        header: () => column.header,
        cell: (context) =>
          column.cell
            ? column.cell(context.row.original)
            : column.accessor
              ? String(context.row.original[column.accessor] ?? "—")
              : null
      })
    ) as ColumnDef<typeof tableFeaturesConfig, TData>[];
  }, [columns]);

  const table = useTable({
    features: tableFeaturesConfig,
    columns: tanStackColumns,
    data: filteredData
  });
  const totalColumns = tanStackColumns.length + (selectable ? 1 : 0);
  const visibleRowIds = table
    .getRowModel()
    .rows.map((row) => getRowId(row.original))
    .filter(Boolean);
  const selectedRows = data.filter((row) => selectedRowIds.has(getRowId(row)));
  const allVisibleSelected = visibleRowIds.length > 0 && visibleRowIds.every((id) => selectedRowIds.has(id));
  const someVisibleSelected = visibleRowIds.some((id) => selectedRowIds.has(id));

  function updateSelection(nextIds: Set<string>) {
    setSelectedRowIds(nextIds);
    onSelectionChange?.(data.filter((row) => nextIds.has(getRowId(row))));
  }

  function toggleAll() {
    const nextIds = new Set(selectedRowIds);
    if (allVisibleSelected) visibleRowIds.forEach((id) => nextIds.delete(id));
    else visibleRowIds.forEach((id) => nextIds.add(id));
    updateSelection(nextIds);
  }

  function toggleRow(row: TData) {
    const id = getRowId(row);
    if (!id) return;
    const nextIds = new Set(selectedRowIds);
    if (nextIds.has(id)) nextIds.delete(id);
    else nextIds.add(id);
    updateSelection(nextIds);
  }

  function clearSelection() {
    updateSelection(new Set());
  }

  useEffect(() => {
    if (!selectable) return;
    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape" && selectedRowIds.size > 0) clearSelection();
    }
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [selectable, selectedRowIds]);

  return (
    <div className="overflow-hidden">
      {selectable && selectedRows.length > 0 && selectionActions?.(selectedRows, clearSelection)}
      <Table>
        <TableHeader>
          {table.getHeaderGroups().map((headerGroup) => (
            <TableRow key={headerGroup.id}>
              {selectable && (
                <TableHead className="w-12 px-4">
                  <input
                    type="checkbox"
                    aria-label="Select all visible rows"
                    checked={allVisibleSelected}
                    ref={(input) => {
                      if (input) input.indeterminate = someVisibleSelected && !allVisibleSelected;
                    }}
                    onChange={toggleAll}
                    className="size-3 rounded-[3px] accent-blue-600"
                  />
                </TableHead>
              )}
              {headerGroup.headers.map((header, index) => (
                <TableHead key={header.id} className={columns[index]?.className}>
                  {header.isPlaceholder ? null : <table.FlexRender header={header} />}
                </TableHead>
              ))}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {isLoading ? (
            <TableRow>
              <TableCell colSpan={totalColumns} className="text-muted-foreground h-24 text-center">
                {loadingMessage}
              </TableCell>
            </TableRow>
          ) : isError ? (
            <TableRow>
              <TableCell colSpan={totalColumns} className="text-destructive h-24 text-center">
                {errorMessage}
              </TableCell>
            </TableRow>
          ) : table.getRowModel().rows.length ? (
            table.getRowModel().rows.map((row) => {
              const selected = selectedRowIds.has(getRowId(row.original));
              return (
                <TableRow
                  key={row.id}
                  data-state={selected ? "selected" : undefined}
                  role={onRowClick ? "link" : undefined}
                  tabIndex={onRowClick ? 0 : undefined}
                  className={onRowClick ? "cursor-pointer" : undefined}
                  onClick={(event) => {
                    if ((event.target as HTMLElement).closest("input, button, a")) return;
                    onRowClick?.(row.original);
                  }}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      onRowClick?.(row.original);
                    }
                  }}>
                  {selectable && (
                    <TableCell className="w-12 px-4">
                      <input
                        type="checkbox"
                        aria-label="Select row"
                        checked={selected}
                        onChange={() => toggleRow(row.original)}
                        className="size-3 rounded-[3px] accent-blue-600"
                      />
                    </TableCell>
                  )}
                  {row.getAllCells().map((cell, index) => (
                    <TableCell key={cell.id} className={columns[index]?.className}>
                      <table.FlexRender cell={cell} />
                    </TableCell>
                  ))}
                </TableRow>
              );
            })
          ) : (
            <TableRow>
              <TableCell colSpan={totalColumns} className="text-muted-foreground h-24 text-center">
                {emptyMessage}
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}
