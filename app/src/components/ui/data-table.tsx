import { type ReactNode, useMemo } from "react";
import { type ColumnDef, createColumnHelper, tableFeatures, useTable } from "@tanstack/react-table";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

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
}

export function DataTable<TData extends object>({
  columns,
  data,
  isLoading = false,
  isError = false,
  loadingMessage = "Loading...",
  errorMessage = "Could not load data.",
  emptyMessage = "No results."
}: DataTableProps<TData>) {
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
    data
  });
  const totalColumns = tanStackColumns.length;

  return (
    <div className="overflow-hidden">
      <Table>
        <TableHeader>
          {table.getHeaderGroups().map((headerGroup) => (
            <TableRow key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <TableHead key={header.id}>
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
            table.getRowModel().rows.map((row) => (
              <TableRow key={row.id}>
                {row.getAllCells().map((cell) => (
                  <TableCell key={cell.id}>
                    <table.FlexRender cell={cell} />
                  </TableCell>
                ))}
              </TableRow>
            ))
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
