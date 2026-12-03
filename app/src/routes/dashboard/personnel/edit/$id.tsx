import { createFileRoute } from "@tanstack/react-router";
import { PersonnelEditPage } from "@/features/personnel/personnel";

export const Route = createFileRoute("/dashboard/personnel/edit/$id")({ component: PersonnelEditPage });
