import { createFileRoute } from "@tanstack/react-router";
import { UserDetailsPage } from "@/features/user-management/user-details-page";

export const Route = createFileRoute("/dashboard/settings/users/$id")({ component: UserDetailsPage });
