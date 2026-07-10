import { useContext } from "react";
import AuthContext from "../../contexts/auth/AuthContext";
import type { AuthContextType } from "../../types/auth/AuthContext";

export const useAuth = (): AuthContextType => {
  return useContext(AuthContext);
};
