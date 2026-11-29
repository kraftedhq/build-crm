import { createFileRoute } from "@tanstack/react-router";
import { UsersPage } from "@/features/user-management/user-management";

export const Route = createFileRoute("/dashboard/settings/users")({ component: UsersPage });
