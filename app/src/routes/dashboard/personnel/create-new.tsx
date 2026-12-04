import { createFileRoute } from "@tanstack/react-router";
import { AddPersonnelForm } from "@/features/personnel/add-personnel-form";

export const Route = createFileRoute("/dashboard/personnel/create-new")({
  component: () => <AddPersonnelForm />
});
