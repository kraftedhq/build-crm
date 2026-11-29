import { createFileRoute } from "@tanstack/react-router";
import { SignIn } from "@/pages/sign-in";

export const Route = createFileRoute("/")({
  component: SignIn
});
