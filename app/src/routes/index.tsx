import { createFileRoute } from "@tanstack/react-router";
import { SignIn } from "@/pages/auth/sign-in";

export const Route = createFileRoute("/")({
  component: SignIn
});
