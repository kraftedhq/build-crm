import { createFileRoute } from "@tanstack/react-router";
import { ContractFormPage } from "@/features/contracts/contract-form";

export const Route = createFileRoute("/dashboard/contracts/create")({
  component: ContractFormPage
});
