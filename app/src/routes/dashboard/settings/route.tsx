import { createFileRoute } from "@tanstack/react-router";
import { UserManagementLayout } from "@/features/user-management/user-management-layout";

export const Route = createFileRoute("/dashboard/settings")({ component: UserManagementLayout });
