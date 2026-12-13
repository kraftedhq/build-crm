import { createFileRoute } from "@tanstack/react-router";
import { RequisitionDetailsRoutePage } from "@/features/requisitions/requisition-details";

export const Route = createFileRoute("/dashboard/requisitions/$id")({
  component: RequisitionDetailsRoutePage
});
