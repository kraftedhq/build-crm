import { createFileRoute } from "@tanstack/react-router";
import { UserDetailsPage } from "@/features/user-management/user-management";

export const Route = createFileRoute("/dashboard/settings/users/$number")({ component: UserDetailsPage });
