import { createFileRoute } from "@tanstack/react-router";
import { PersonnelFormPage } from "@/features/personnel/personnel";

export const Route = createFileRoute("/dashboard/personnel/create-new")({
  component: () => <PersonnelFormPage />
});
