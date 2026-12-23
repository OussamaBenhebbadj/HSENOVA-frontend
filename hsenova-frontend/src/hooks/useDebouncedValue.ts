"use client";

import { useEffect, useState } from "react";

/** Retarde la mise à jour d'une valeur (recherche au fil de la frappe) */
export function useDebouncedValue<T>(value: T, delay = 350) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}
