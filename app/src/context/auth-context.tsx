import { type ReactNode, useCallback, useEffect, useState } from "react";
import axios from "axios";
import { AuthContext } from "@/context/auth-context-value";
import { getCookie, removeCookie, setCookie } from "@/lib/auth-headers";
import { loginWithCredentials, validateSession } from "@/services/auth-service";

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [token, setToken] = useState<string | null>(() => getCookie("token"));
  const [userNumber, setUserNumber] = useState<string | null>(() => getCookie("userNumber"));
  const [userRole, setUserRole] = useState<string | null>(() => getCookie("userRole"));
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isValidatingSession, setIsValidatingSession] = useState(Boolean(token && userNumber && userRole));

  const logout = useCallback(() => {
    setToken(null);
    setUserNumber(null);
    setUserRole(null);
    setIsAuthenticated(false);
    setIsValidatingSession(false);
    removeCookie("token");
    removeCookie("userRole");
    removeCookie("userNumber");
  }, []);

  useEffect(() => {
    if (!token || !userNumber || !userRole) {
      logout();
      return;
    }

    let active = true;
    setIsAuthenticated(false);
    setIsValidatingSession(true);

    validateSession()
      .then(() => {
        if (active) setIsAuthenticated(true);
      })
      .catch((error: unknown) => {
        if (!active) return;

        if (axios.isAxiosError(error) && (error.response?.status === 401 || error.response?.status === 403)) {
          logout();
          return;
        }

        logout();
      })
      .finally(() => {
        if (active) setIsValidatingSession(false);
      });

    return () => {
      active = false;
    };
  }, [logout, token, userNumber, userRole]);

  const login = async (email: string, password: string) => {
    const data = await loginWithCredentials(email, password);

    setCookie("token", data.token);
    setCookie("userNumber", data.userNumber);
    setCookie("userRole", data.role);
    setToken(data.token);
    setUserNumber(data.userNumber);
    setUserRole(data.role);
  };

  return (
    <AuthContext.Provider value={{ token, userNumber, login, logout, userRole, isAuthenticated, isValidatingSession }}>
      {children}
    </AuthContext.Provider>
  );
};
