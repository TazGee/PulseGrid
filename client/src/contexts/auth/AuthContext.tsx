import { createContext, useState, type ReactNode } from "react";
import { jwtDecode } from "jwt-decode";
import type { AuthUser } from "../../types/auth/AuthUser";
import type { JwtTokenClaims } from "../../types/auth/JwtTokenClaims";

type Ctx = {
  user: AuthUser | null;
  token: string | null;
  login: (token: string) => void;
  setAuthenticatedUser: (token: string, user: AuthUser) => void;
  logout: () => void;
  isAuthenticated: boolean;
  isLoading: boolean;
};

const defaultAuthContext: Ctx = {
  user: null,
  token: null,
  login: () => {},
  setAuthenticatedUser: () => {},
  logout: () => {},
  isAuthenticated: false,
  isLoading: false,
};

const AuthContext = createContext<Ctx>(defaultAuthContext);

const TOKEN_KEY = "authToken";
const USER_KEY = "authUser";

const decode = (token: string): JwtTokenClaims | null => {
  try {
    const decoded = jwtDecode<JwtTokenClaims>(token);
    return decoded?.id ? decoded : null;
  } catch {
    return null;
  }
};

const expired = (token: string): boolean => {
  try {
    const decoded = jwtDecode<{ exp?: number }>(token);
    return !decoded?.exp || decoded.exp < Date.now() / 1000;
  } catch {
    return true;
  }
};

const mapClaimsToUser = (claims: JwtTokenClaims): AuthUser => {
  return {
    id: claims.id,
    username: claims.username,
    name: claims.name,
    email: claims.email,
    role: claims.role,
    profilePicture: claims.profilePicture ?? null,
  };
};

const readSavedUser = (): AuthUser | null => {
  const rawUser = localStorage.getItem(USER_KEY);

  if (!rawUser) {
    return null;
  }

  try {
    return JSON.parse(rawUser) as AuthUser;
  } catch {
    localStorage.removeItem(USER_KEY);
    return null;
  }
};

const getInitialAuth = (): { token: string | null; user: AuthUser | null } => {
  const savedToken = localStorage.getItem(TOKEN_KEY);

  if (!savedToken || expired(savedToken)) {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    return { token: null, user: null };
  }

  const savedUser = readSavedUser();

  if (savedUser) {
    return {
      token: savedToken,
      user: savedUser,
    };
  }

  const claims = decode(savedToken);

  if (!claims) {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    return { token: null, user: null };
  }

  return {
    token: savedToken,
    user: mapClaimsToUser(claims),
  };
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const initial = getInitialAuth();

  const [token, setToken] = useState<string | null>(initial.token);
  const [user, setUser] = useState<AuthUser | null>(initial.user);
  const [isLoading] = useState(false);

  const login = (newToken: string) => {
    const claims = decode(newToken);

    if (!claims || expired(newToken)) {
      return;
    }

    const authUser = mapClaimsToUser(claims);

    setToken(newToken);
    setUser(authUser);

    localStorage.setItem(TOKEN_KEY, newToken);
    localStorage.setItem(USER_KEY, JSON.stringify(authUser));
  };

  const setAuthenticatedUser = (newToken: string, newUser: AuthUser) => {
    if (expired(newToken)) {
      return;
    }

    setToken(newToken);
    setUser(newUser);

    localStorage.setItem(TOKEN_KEY, newToken);
    localStorage.setItem(USER_KEY, JSON.stringify(newUser));
  };

  const logout = () => {
    setToken(null);
    setUser(null);

    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        login,
        setAuthenticatedUser,
        logout,
        isAuthenticated: !!user && !!token,
        isLoading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export default AuthContext;