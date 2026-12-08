import { createFileRoute } from "@tanstack/react-router";
import { PasswordReset } from "@/pages/auth/password-reset";

export const Route = createFileRoute("/reset-password")({
  component: PasswordReset
});
