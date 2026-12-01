import { createContext, useContext } from "react";
import type { Saree } from "@/data/sarees";

export type CatalogContextValue = {
  sarees: Saree[];
  loading: boolean;
  error: string;
  refreshCatalog: () => Promise<Saree[]>;
};

export const CatalogContext = createContext<CatalogContextValue | null>(null);

export function useCatalog() {
  const context = useContext(CatalogContext);
  if (!context) throw new Error("useCatalog must be used inside CatalogProvider");
  return context;
}
