import { createFileRoute } from "@tanstack/react-router";
import { SetPassword } from "@/pages/set-password";

export const Route = createFileRoute("/set-password")({
  component: SetPassword
});
