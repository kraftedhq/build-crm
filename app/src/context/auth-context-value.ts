import { createContext } from "react";

export interface AuthContextProps {
  token: string | null;
  userNumber: string | null;
  userRole: string | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextProps | undefined>(undefined);
