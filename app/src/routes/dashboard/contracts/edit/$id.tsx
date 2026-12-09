import { createFileRoute } from "@tanstack/react-router";
import { ContractEditPage } from "@/features/contracts/contract-form";

export const Route = createFileRoute("/dashboard/contracts/edit/$id")({
  component: ContractEditPage
});
