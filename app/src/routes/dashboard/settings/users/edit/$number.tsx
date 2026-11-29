import { createFileRoute } from "@tanstack/react-router";
import { EditUserPage } from "@/features/user-management/user-management";

export const Route = createFileRoute("/dashboard/settings/users/edit/$number")({ component: EditUserPage });
