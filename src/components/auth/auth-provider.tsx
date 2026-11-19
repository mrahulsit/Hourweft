"use client";

import { useEffect, useState, createContext, useContext, ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { api, getToken, clearToken } from "@/lib/api";
import type { AuthUser } from "@/lib/constants";

interface AuthContextValue {
  user: AuthUser | null;
  logout: () => void;
  updateUser: (patch: Partial<AuthUser>) => void;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  logout: () => {},
  updateUser: () => {},
});

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const pathname = usePathname();
  const router = useRouter();

  const onLogin = pathname === "/login";

  // Check the session once per mount, in the background; pages render meanwhile.
  useEffect(() => {
    if (!getToken()) {
      if (!onLogin) router.replace("/login");
      return;
    }
    let retry: ReturnType<typeof setTimeout> | undefined;
    const load = () =>
      api.auth
        .me()
        .then(({ user }) => {
          setUser(user);
          if (onLogin) router.replace("/");
        })
        // Only a 401 means signed out, and api.ts already clears the token and redirects for it.
        // A cancelled request or the API being briefly down must not log the user out: try again.
        .catch(() => {
          retry = setTimeout(load, 3000);
        });
    load();
    return () => clearTimeout(retry);
  }, [onLogin, router]);

  const logout = () => {
    clearToken();
    setUser(null);
    router.replace("/login");
  };

  const updateUser = (patch: Partial<AuthUser>) => {
    setUser((prev) => (prev ? { ...prev, ...patch } : prev));
  };

  return (
    <AuthContext.Provider value={{ user, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}
