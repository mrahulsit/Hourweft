"use client";

import { useEffect, useState, createContext, useContext, ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { api, getToken, clearToken } from "@/lib/api";
import type { AuthUser } from "@/lib/constants";

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  loading: true,
  logout: () => {},
});

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    // The /auth/callback page handles the OAuth token itself.
    if (pathname === "/auth/callback") return;

    Promise.resolve().then(() => {
      const token = getToken();
      if (!token) {
        setLoading(false);
        if (pathname !== "/login") {
          router.replace("/login");
        }
        return;
      }

      api.auth
        .me()
        .then(({ user }) => {
          setUser(user);
          setLoading(false);
          if (pathname === "/login" || pathname === "/auth/callback") {
            router.replace("/");
          }
        })
        .catch(() => {
          clearToken();
          setUser(null);
          setLoading(false);
          if (pathname !== "/login") {
            router.replace("/login");
          }
        });
    });
  }, [pathname, router]);

  const logout = () => {
    clearToken();
    setUser(null);
    router.replace("/login");
  };

  if (pathname === "/login" || pathname === "/auth/callback") {
    return <>{children}</>;
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-blue-600 border-t-transparent" />
          <p className="text-sm text-gray-500">Loading…</p>
        </div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <AuthContext.Provider value={{ user, loading, logout }}>{children}</AuthContext.Provider>
  );
}
