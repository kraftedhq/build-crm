import { AuthContext } from "@/context/auth-context-value";
import { getCookie, removeCookie, setCookie } from "@/lib/auth-headers";
import { loginWithCredentials } from "@/services/auth-service";
import { type ReactNode, useState } from "react";

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [token, setToken] = useState<string | null>(() => getCookie("token"));
  const [userNumber, setUserNumber] = useState<string | null>(() => getCookie("userNumber"));
  const [userRole, setUserRole] = useState<string | null>(() => getCookie("userRole"));

  const login = async (email: string, password: string) => {
    const data = await loginWithCredentials(email, password);

    setToken(data.token);
    setUserNumber(data.userNumber);
    setUserRole(data.role);
    setCookie("token", data.token);
    setCookie("userNumber", data.userNumber);
    setCookie("userRole", data.role);
  };

  const logout = () => {
    setToken(null);
    setUserNumber(null);
    setUserRole(null);
    removeCookie("token");
    removeCookie("userRole");
    removeCookie("userNumber");
  };

  return <AuthContext.Provider value={{ token, userNumber, login, logout, userRole }}>{children}</AuthContext.Provider>;
};
