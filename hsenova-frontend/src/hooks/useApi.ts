"use client";

import { useCallback, useEffect, useState } from "react";
import { errorMessage } from "@/src/lib/api";

interface ApiState<T> {
  data: T | null;
  error: string;
  loading: boolean;
}

/**
 * Charge des données depuis l'API au montage et quand `fetcher` change.
 * `fetcher` doit être mémorisé avec useCallback (ses dépendances = paramètres).
 *
 *   const fetcher = useCallback(() => listUsers(filters), [filters]);
 *   const { data, loading, error, reload } = useApi(fetcher);
 */
export function useApi<T>(fetcher: () => Promise<T>) {
  const [state, setState] = useState<ApiState<T>>({ data: null, error: "", loading: true });
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let active = true;
    fetcher().then(
      (data) => active && setState({ data, error: "", loading: false }),
      (err) => active && setState((s) => ({ ...s, error: errorMessage(err), loading: false }))
    );
    return () => {
      active = false;
    };
  }, [fetcher, version]);

  /** Relance la requête (après une création, suppression...) */
  const reload = useCallback(() => {
    setState((s) => ({ ...s, loading: true }));
    setVersion((v) => v + 1);
  }, []);

  /** Met à jour les données localement sans recharger */
  const setData = useCallback((updater: (data: T | null) => T | null) => {
    setState((s) => ({ ...s, data: updater(s.data) }));
  }, []);

  return { ...state, reload, setData };
}
