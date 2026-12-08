import type { ManagedUserRole, ManagedUserStatus } from "@/types";

export const roles: Array<{ value: ManagedUserRole; label: string }> = [
  { value: "STAFF", label: "Staff" },
  { value: "ADMIN", label: "Administrator" }
];

export const statuses: Array<{ value: ManagedUserStatus; label: string }> = [
  { value: "ACTIVE", label: "Active" },
  { value: "INACTIVE", label: "Inactive" },
  { value: "PENDING", label: "Pending" }
];

export function roleLabel(role: ManagedUserRole) {
  return roles.find((item) => item.value === role)?.label ?? role;
}

export function statusLabel(status: ManagedUserStatus) {
  return statuses.find((item) => item.value === status)?.label ?? status;
}
