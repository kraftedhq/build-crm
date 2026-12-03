import { createFileRoute } from "@tanstack/react-router";
import { RequisitionEditPage } from "@/features/requisitions/requisition-form";

export const Route = createFileRoute("/dashboard/requisitions/$id")({
  component: RequisitionEditPage
});
