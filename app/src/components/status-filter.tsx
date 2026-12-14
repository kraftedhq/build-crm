import { ChevronDown } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";

export interface StatusFilterOption {
  value: string;
  label: string;
}

interface StatusFilterProps {
  value: string;
  options: StatusFilterOption[];
  onValueChange: (value: string) => void;
  ariaLabel: string;
}

export function StatusFilter({ value, options, onValueChange, ariaLabel }: StatusFilterProps) {
  const label = options.find((option) => option.value === value)?.label ?? options[0]?.label ?? "All";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className="hover:text-foreground flex items-center gap-1.5 text-sm font-medium"
          aria-label={ariaLabel}>
          {label}
          <ChevronDown className="size-4" aria-hidden="true" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-56">
        <DropdownMenuRadioGroup value={value} onValueChange={onValueChange}>
          {options.map((option) => (
            <DropdownMenuRadioItem key={option.value} value={option.value}>
              {option.label}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
