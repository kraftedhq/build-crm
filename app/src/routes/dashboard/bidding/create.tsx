import { createFileRoute } from "@tanstack/react-router";
import { BidFormPage } from "@/features/bidding/bid-form";

export const Route = createFileRoute("/dashboard/bidding/create")({
  component: BidFormPage
});
