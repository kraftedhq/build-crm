import { AuthContext, type AuthContextProps } from "@/context/auth-context-value";
import { useContext } from "react";

export const useAuth = (): AuthContextProps => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
