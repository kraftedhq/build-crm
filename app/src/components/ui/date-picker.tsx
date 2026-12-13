"use client";

import * as React from "react";
import { CalendarDays } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Field, FieldLabel } from "@/components/ui/field";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

interface DatePickerSimpleProps {
  name?: string;
  id?: string;
  label?: string;
  defaultValue?: string;
  value?: string;
  onChange?: (value: string) => void;
  required?: boolean;
  className?: string;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
}

function parseDate(value?: string): Date | undefined {
  if (!value) return undefined;
  const [year, month, day] = value.slice(0, 10).split("-").map(Number);
  if (!year || !month || !day) return undefined;
  const date = new Date(year, month - 1, day);
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day ? date : undefined;
}

function formatDate(date?: Date): string {
  if (!date) return "";
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function DatePickerSimple({
  name,
  id,
  label = "Date",
  defaultValue,
  value,
  onChange,
  required,
  className,
  "aria-invalid": ariaInvalid,
  "aria-describedby": ariaDescribedBy
}: DatePickerSimpleProps) {
  const [open, setOpen] = React.useState(false);
  const [uncontrolledDate, setUncontrolledDate] = React.useState(() => parseDate(defaultValue));
  const date = value === undefined ? uncontrolledDate : parseDate(value);
  const controlId = id ?? name ?? "date";
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const startMonth = new Date(today.getFullYear() - 10, 0);
  const endMonth = new Date(today.getFullYear() + 10, 11);

  function selectDate(selectedDate?: Date) {
    if (value === undefined) setUncontrolledDate(selectedDate);
    onChange?.(formatDate(selectedDate));
    setOpen(false);
  }

  return (
    <Field className={className ?? "w-44"}>
      {label ? <FieldLabel htmlFor={controlId}>{label}</FieldLabel> : null}
      {name ? <input type="hidden" name={name} required={required} value={formatDate(date)} readOnly /> : null}
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger
          render={
            <Button
              variant="outline"
              id={controlId}
              aria-invalid={ariaInvalid}
              aria-describedby={ariaDescribedBy}
              className="h-9 w-full justify-between px-3 py-0 text-sm font-normal hover:bg-white hover:text-black">
              <span className="truncate">
                {(date ?? today).toLocaleDateString(undefined, {
                  day: "2-digit",
                  month: "short",
                  year: "numeric"
                })}
              </span>
              <CalendarDays aria-hidden="true" className="size-4 shrink-0" />
            </Button>
          }
        />
        <PopoverContent className="w-auto overflow-hidden p-0" align="start">
          <Calendar
            mode="single"
            selected={date}
            defaultMonth={date}
            captionLayout="dropdown"
            startMonth={startMonth}
            endMonth={endMonth}
            disabled={{ before: today }}
            onSelect={selectDate}
          />
        </PopoverContent>
      </Popover>
    </Field>
  );
}
