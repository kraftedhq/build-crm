import { createFileRoute } from "@tanstack/react-router";
import { SubcontractEditPage } from "@/features/subcontracts/subcontract-form";

export const Route = createFileRoute("/dashboard/subcontracts/$id")({
  component: SubcontractEditPage
});
