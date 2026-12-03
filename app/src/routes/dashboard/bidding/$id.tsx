import { createFileRoute } from "@tanstack/react-router";
import { BidEditPage } from "@/features/bidding/bid-form";

export const Route = createFileRoute("/dashboard/bidding/$id")({
  component: BidEditPage
});
