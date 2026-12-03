import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { allSarees } from "@/data/catalog";
import type { Saree } from "@/data/sarees";
import { CatalogContext } from "@/lib/catalog-context";

type CatalogResponse = { sarees?: Saree[]; error?: string };

async function readCatalogResponse(response: Response): Promise<CatalogResponse> {
  return (await response.json().catch(() => ({}))) as CatalogResponse;
}

export function CatalogProvider({ children }: { children: ReactNode }) {
  const [sarees, setSarees] = useState<Saree[]>(allSarees);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const refreshCatalog = useCallback(async () => {
    const response = await fetch("/api/catalog", {
      credentials: "same-origin",
      cache: "no-store",
    });
    const payload = await readCatalogResponse(response);
    if (!response.ok || !payload.sarees) {
      throw new Error(payload.error ?? "Could not load the saree collection.");
    }
    setSarees(payload.sarees);
    setError("");
    return payload.sarees;
  }, []);

  useEffect(() => {
    let active = true;
    void refreshCatalog()
      .catch((cause: unknown) => {
        if (active)
          setError(cause instanceof Error ? cause.message : "Could not load the saree collection.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [refreshCatalog]);

  const value = useMemo(
    () => ({ sarees, loading, error, refreshCatalog }),
    [sarees, loading, error, refreshCatalog],
  );
  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}
