import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { cn } from "cn";
import { Check, ChevronDown, LoaderCircle, Search } from "lucide-react";
import { Popover as PopoverPrimitive } from "radix-ui";
import { getApi } from "@/services/api-service";

export interface RemoteSelectOption {
  id: string;
  label: string;
  data?: Record<string, unknown>;
}

interface RemoteSearchSelectProps {
  id: string;
  endpoint: string;
  queryKey: string;
  optionLabelKey: string;
  getOptionLabel?: (option: Record<string, unknown>) => string;
  value?: string;
  selectedOption?: RemoteSelectOption;
  placeholder: string;
  emptyMessage?: string;
  onValueChange: (value: string, option: RemoteSelectOption) => void;
  disabled?: boolean;
}

export function RemoteSearchSelect({
  id,
  endpoint,
  queryKey,
  optionLabelKey,
  getOptionLabel,
  value,
  selectedOption,
  placeholder,
  emptyMessage = "No results found.",
  onValueChange,
  disabled = false
}: RemoteSearchSelectProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [chosenOption, setChosenOption] = useState<RemoteSelectOption>();
  const searchInputRef = useRef<HTMLInputElement>(null);
  const isDebouncing = search.trim() !== debouncedSearch;

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedSearch(search.trim()), 300);
    return () => window.clearTimeout(timer);
  }, [search]);

  const resultsQuery = useQuery({
    queryKey: ["remote-search-select", queryKey, endpoint, debouncedSearch],
    enabled: !disabled && open && !isDebouncing && (debouncedSearch.length === 0 || debouncedSearch.length >= 2),
    staleTime: 30_000,
    queryFn: async () => {
      const params = new URLSearchParams({
        page: "1",
        per_page: debouncedSearch ? "20" : "10"
      });
      if (debouncedSearch) params.set("search", debouncedSearch);
      const separator = endpoint.includes("?") ? "&" : "?";
      const { data } = await getApi<Record<string, unknown>>(`${endpoint}${separator}${params.toString()}`);
      const options = data[queryKey] as Array<Record<string, unknown>> | undefined;
      return (options ?? []).map((option) => ({
        id: String(option.id),
        label: getOptionLabel?.(option) ?? String(option[optionLabelKey] ?? ""),
        data: option
      }));
    }
  });

  const displayOption =
    value && selectedOption?.id === value
      ? selectedOption
      : value && chosenOption?.id === value
        ? chosenOption
        : undefined;

  function choose(option: RemoteSelectOption) {
    setChosenOption(option);
    onValueChange(option.id, option);
    setOpen(false);
    setSearch("");
  }

  return (
    <PopoverPrimitive.Root open={disabled ? false : open} onOpenChange={(nextOpen) => !disabled && setOpen(nextOpen)}>
      <PopoverPrimitive.Trigger asChild>
        <button
          id={id}
          type="button"
          role="combobox"
          aria-expanded={open}
          aria-controls={`${id}-options`}
          disabled={disabled}
          className="focus-visible:ring-ring/50 flex h-9 w-full items-center justify-between gap-2 rounded-md border border-gray-300 bg-transparent px-3 text-left text-sm shadow-xs outline-none focus-visible:border-gray-300 focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50">
          <span className={cn("truncate", !displayOption && "text-muted-foreground")}>
            {displayOption?.label ?? placeholder}
          </span>
          <ChevronDown className="text-muted-foreground size-4 shrink-0" />
        </button>
      </PopoverPrimitive.Trigger>
      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Content
          align="start"
          sideOffset={4}
          className="bg-popover text-popover-foreground z-50 w-(--radix-popover-trigger-width) rounded-md border border-gray-300 shadow-md outline-none"
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            searchInputRef.current?.focus();
          }}>
          <div className="flex items-center gap-2 border-b border-gray-300 px-3">
            <input
              ref={searchInputRef}
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search..."
              aria-label="Search options"
              className="placeholder:text-muted-foreground h-10 w-full border-0 bg-transparent text-sm ring-0 outline-none focus:border-0 focus:ring-0 focus:outline-none focus-visible:border-0 focus-visible:ring-0"
            />
            <Search className="text-muted-foreground size-4 shrink-0" />
          </div>
          <div id={`${id}-options`} role="listbox" aria-labelledby={id} className="max-h-60 overflow-y-auto p-1">
            {search.trim().length > 0 && search.trim().length < 2 ? (
              <p className="text-muted-foreground px-3 py-6 text-center text-sm">Type at least 2 characters.</p>
            ) : isDebouncing || resultsQuery.isFetching ? (
              <p className="text-muted-foreground flex items-center justify-center gap-2 px-3 py-6 text-sm">
                <LoaderCircle className="size-4 animate-spin" /> Searching...
              </p>
            ) : resultsQuery.data?.length ? (
              resultsQuery.data.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  role="option"
                  aria-selected={value === option.id}
                  onClick={() => choose(option)}
                  className="hover:bg-accent hover:text-accent-foreground flex w-full items-center gap-2 rounded-sm px-2 py-2 text-left text-sm">
                  <Check className={cn("size-4 shrink-0", value === option.id ? "opacity-100" : "opacity-0")} />
                  <span className="truncate">{option.label}</span>
                </button>
              ))
            ) : (
              <p className="text-muted-foreground px-3 py-6 text-center text-sm">
                {resultsQuery.isError ? "Search failed. Try again." : emptyMessage}
              </p>
            )}
          </div>
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  );
}
