import { Navigate, createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/dashboard/material-prices/edit/$number")({
  component: () => <Navigate to="/dashboard/material-prices" />
});
