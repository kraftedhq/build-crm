import { createFileRoute } from "@tanstack/react-router";
import { ContractDetailsRoutePage } from "@/features/contracts/contract-details";

export const Route = createFileRoute("/dashboard/contracts/$id")({
  component: ContractDetailsRoutePage
});
