import type { ReactNode } from "react";
import { Download, Ellipsis, Plus, Printer, RefreshCw, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";

type EntityPageActionsProps = {
  onRefresh: () => void;
  onExportAll: () => void;
} & ({ onCreate: () => void; createAction?: never } | { createAction: ReactNode; onCreate?: never });

export function EntityPageActions(props: EntityPageActionsProps) {
  const { onRefresh, onExportAll } = props;
  return (
    <div className="flex items-center gap-2">
      {props.createAction ?? (
        <Button type="button" onClick={props.onCreate}>
          <Plus aria-hidden="true" />
          New
        </Button>
      )}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button type="button" variant="outline" size="icon" aria-label="Page actions">
            <Ellipsis aria-hidden="true" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-52">
          <DropdownMenuItem onSelect={onExportAll}>
            <Download aria-hidden="true" />
            Export All
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={onRefresh}>
            <RefreshCw aria-hidden="true" />
            Refresh List
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

interface EntitySelectionActionsProps<T> {
  selectedRows: T[];
  clearSelection: () => void;
  onExport: (rows: T[]) => void;
  onDelete?: (rows: T[]) => void;
  children?: ReactNode;
}

export function EntitySelectionActions<T>({
  selectedRows,
  clearSelection,
  onExport,
  onDelete,
  children
}: EntitySelectionActionsProps<T>) {
  return (
    <div className="flex min-h-14 flex-wrap items-center gap-2 border-b px-4 py-2">
      <Button variant="outline" size="sm" disabled>
        Bulk Update
      </Button>
      {children}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button type="button" variant="outline" size="icon" aria-label="Selected row actions">
            <Ellipsis aria-hidden="true" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-48">
          <DropdownMenuItem onSelect={() => onExport(selectedRows)}>
            <Download aria-hidden="true" />
            Export Selected
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => window.print()}>
            <Printer aria-hidden="true" />
            Print
          </DropdownMenuItem>
          {onDelete && (
            <DropdownMenuItem onSelect={() => onDelete(selectedRows)}>
              <Trash2 className="text-destructive" aria-hidden="true" />
              Delete
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
      <span className="text-muted-foreground ml-auto text-sm">{selectedRows.length} selected</span>
      <span className="text-muted-foreground hidden text-xs sm:inline">Esc</span>
      <Button type="button" variant="ghost" size="icon-sm" aria-label="Clear selection" onClick={clearSelection}>
        <X className="text-destructive" aria-hidden="true" />
      </Button>
    </div>
  );
}
