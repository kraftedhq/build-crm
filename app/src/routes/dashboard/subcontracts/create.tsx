import { createFileRoute } from "@tanstack/react-router";
import { SubcontractFormPage } from "@/features/subcontracts/subcontract-form";

export const Route = createFileRoute("/dashboard/subcontracts/create")({
  component: SubcontractFormPage
});
