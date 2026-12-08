import { Navigate, Outlet } from "@tanstack/react-router";
import { configProperties } from "@/config";
import { useAuth } from "@/hooks/use-auth";

export function UserManagementLayout() {
  const { userRole } = useAuth();
  if (userRole !== configProperties.roles.admin) return <Navigate to="/dashboard" />;
  return <Outlet />;
}
