import { createFileRoute } from "@tanstack/react-router";
import { SetPassword } from "@/pages/auth/set-password";

export const Route = createFileRoute("/set-password")({
  component: SetPassword
});
