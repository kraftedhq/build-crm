import { Fragment } from "react";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious
} from "@/components/ui/pagination";

interface DataPaginationProps {
  page: number;
  pageSize: number;
  totalCount: number;
  itemLabel: string;
  disabled?: boolean;
  onPageChange: (page: number) => void;
}

export function DataPagination({
  page,
  pageSize,
  totalCount,
  itemLabel,
  disabled = false,
  onPageChange
}: DataPaginationProps) {
  const pageCount = Math.max(1, Math.ceil(totalCount / pageSize));
  const pages = Array.from(new Set([1, page - 1, page, page + 1, pageCount]))
    .filter((pageNumber) => pageNumber >= 1 && pageNumber <= pageCount)
    .sort((left, right) => left - right);

  function changePage(event: React.MouseEvent<HTMLAnchorElement>, nextPage: number) {
    event.preventDefault();
    if (!disabled && nextPage >= 1 && nextPage <= pageCount && nextPage !== page) onPageChange(nextPage);
  }

  return (
    <div className="text-muted-foreground flex flex-wrap items-center justify-between gap-3 text-sm">
      <span>
        {totalCount} {itemLabel}
      </span>
      <Pagination className="mx-0 w-auto">
        <PaginationContent>
          <PaginationItem>
            <PaginationPrevious
              href="#"
              aria-disabled={disabled || page <= 1}
              tabIndex={disabled || page <= 1 ? -1 : undefined}
              className={disabled || page <= 1 ? "pointer-events-none opacity-50" : undefined}
              onClick={(event) => changePage(event, page - 1)}
            />
          </PaginationItem>
          {pages.map((pageNumber, index) => (
            <Fragment key={pageNumber}>
              {index > 0 && pageNumber - pages[index - 1] > 1 && (
                <PaginationItem>
                  <PaginationEllipsis />
                </PaginationItem>
              )}
              <PaginationItem>
                <PaginationLink
                  href="#"
                  size="icon"
                  isActive={pageNumber === page}
                  aria-disabled={disabled}
                  tabIndex={disabled ? -1 : undefined}
                  className={disabled ? "pointer-events-none opacity-50" : undefined}
                  onClick={(event) => changePage(event, pageNumber)}>
                  {pageNumber}
                </PaginationLink>
              </PaginationItem>
            </Fragment>
          ))}
          <PaginationItem>
            <PaginationNext
              href="#"
              aria-disabled={disabled || page >= pageCount}
              tabIndex={disabled || page >= pageCount ? -1 : undefined}
              className={disabled || page >= pageCount ? "pointer-events-none opacity-50" : undefined}
              onClick={(event) => changePage(event, page + 1)}
            />
          </PaginationItem>
        </PaginationContent>
      </Pagination>
    </div>
  );
}
