import { createFileRoute, redirect } from "@tanstack/react-router";
import { getCookie } from "@/lib/auth-headers";
import { Dashboard } from "@/pages/dashboard";

export const Route = createFileRoute("/dashboard")({
  beforeLoad: () => {
    const token = getCookie("token");
    const userNumber = getCookie("userNumber");
    const userRole = getCookie("userRole");

    if (!token || !userNumber || !userRole) {
      throw redirect({ to: "/", replace: true });
    }
  },
  component: Dashboard
});
