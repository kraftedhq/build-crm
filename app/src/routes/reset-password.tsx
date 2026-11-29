import { createFileRoute } from "@tanstack/react-router";
import { PasswordReset } from "@/pages/password-reset";

export const Route = createFileRoute("/reset-password")({
  component: PasswordReset
});
