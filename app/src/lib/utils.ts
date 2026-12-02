import { type ClassValue, clsx } from "clsx";
import { format, isValid, parseISO } from "date-fns";
import { toast } from "sonner";
import { twMerge } from "tailwind-merge";
import { configProperties } from "@/config";

const SUCCESS_DURATION = 4000;
const ERROR_DURATION = 6000;

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(value: number) {
  return new Intl.NumberFormat(configProperties.currency.locale, {
    style: "currency",
    currency: configProperties.currency.code
  }).format(value);
}

export function getCurrencySymbol() {
  return (
    new Intl.NumberFormat(configProperties.currency.locale, {
      style: "currency",
      currency: configProperties.currency.code
    })
      .formatToParts(0)
      .find((part) => part.type === "currency")?.value ?? configProperties.currency.code
  );
}

export function notifySuccess(message: string, description?: string) {
  toast.success(message, { id: "app-notification", description, duration: SUCCESS_DURATION });
}

export function notifyError(message: string, description?: string) {
  toast.error(message, { id: "app-notification", description, duration: ERROR_DURATION });
}

export function formatTimestamp(value?: string) {
  if (!value) return "—";
  const date = parseISO(value);
  return isValid(date) ? format(date, "dd MMM yyyy") : "—";
}

export function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}
