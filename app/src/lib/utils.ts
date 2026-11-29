import { type ClassValue, clsx } from "clsx";
import { toast } from "sonner";
import { twMerge } from "tailwind-merge";

const SUCCESS_DURATION = 4000;
const ERROR_DURATION = 6000;

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function notifySuccess(message: string, description?: string) {
  toast.success(message, { description, duration: SUCCESS_DURATION });
}

export function notifyError(message: string, description?: string) {
  toast.error(message, { description, duration: ERROR_DURATION });
}
