"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { getCurrentUser, getToken, type CurrentUser } from "@/src/lib/api";

interface CurrentUserContextValue {
  user: CurrentUser | null;
  loading: boolean;
  /** Recharge le profil (ex. après modification du nom de l'entreprise) */
  refresh: () => Promise<void>;
}

const CurrentUserContext = createContext<CurrentUserContextValue | null>(null);

/**
 * Charge l'utilisateur connecté une seule fois pour tout l'espace,
 * et protège les pages : sans token ou avec un autre rôle -> /login.
 */
export function CurrentUserProvider({
  requiredRole,
  children,
}: {
  requiredRole?: string;
  children: ReactNode;
}) {
  const router = useRouter();
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      setUser(await getCurrentUser());
    } catch {
      setUser(null);
    }
  }, []);

  useEffect(() => {
    if (!getToken()) {
      router.replace("/login");
      return;
    }
    getCurrentUser()
      .then(setUser, () => setUser(null))
      .finally(() => setLoading(false));
  }, [refresh, router]);

  useEffect(() => {
    if (!loading && user && requiredRole && user.role !== requiredRole) {
      router.replace("/login");
    }
  }, [loading, user, requiredRole, router]);

  return (
    <CurrentUserContext.Provider value={{ user, loading, refresh }}>
      {children}
    </CurrentUserContext.Provider>
  );
}

export function useCurrentUser() {
  const ctx = useContext(CurrentUserContext);
  if (!ctx) throw new Error("useCurrentUser must be used inside <CurrentUserProvider>");
  return ctx;
}
