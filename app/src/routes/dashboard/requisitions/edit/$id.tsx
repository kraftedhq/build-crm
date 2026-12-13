import { createFileRoute } from "@tanstack/react-router";
import { RequisitionEditPage } from "@/features/requisitions/requisition-form";

export const Route = createFileRoute("/dashboard/requisitions/edit/$id")({
  component: RequisitionEditPage
});
