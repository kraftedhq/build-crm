import { createFileRoute } from "@tanstack/react-router";
import { RequisitionFormPage } from "@/features/requisitions/requisition-form";

export const Route = createFileRoute("/dashboard/requisitions/create")({
  component: RequisitionFormPage
});
