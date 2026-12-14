import { createFileRoute } from "@tanstack/react-router";
import { PersonnelDetailsRoutePage } from "@/features/personnel/personnel-details";

export const Route = createFileRoute("/dashboard/personnel/$id")({
  component: PersonnelDetailsRoutePage
});
