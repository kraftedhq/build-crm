import type { ManagedUserRole, ManagedUserStatus } from "@/types";

export const roles: Array<{ value: ManagedUserRole; label: string }> = [
  { value: "STAFF", label: "STAFF" },
  { value: "ADMIN", label: "ADMINISTRATOR" }
];

export const statuses: Array<{ value: ManagedUserStatus; label: string }> = [
  { value: "ACTIVE", label: "ACTIVE" },
  { value: "INACTIVE", label: "INACTIVE" },
  { value: "PENDING", label: "PENDING" }
];

export function roleLabel(role: ManagedUserRole) {
  return roles.find((item) => item.value === role)?.label ?? role;
}

export function statusLabel(status: ManagedUserStatus) {
  return statuses.find((item) => item.value === status)?.label ?? status;
}
