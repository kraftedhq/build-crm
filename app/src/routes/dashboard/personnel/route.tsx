import { createFileRoute } from "@tanstack/react-router";
import { PersonnelPage } from "@/features/personnel/personnel";

export const Route = createFileRoute("/dashboard/personnel")({ component: PersonnelPage });
