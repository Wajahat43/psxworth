"use client";

import { createContext, type ReactNode, useContext, useMemo } from "react";
import { type AssetRegistry, createAssetRegistry } from "./registry";
import type { Instrument } from "./types";

const AssetsContext = createContext<AssetRegistry | null>(null);

export function AssetsProvider({ instruments, children }: { instruments: Instrument[]; children: ReactNode }) {
  const assets = useMemo(() => createAssetRegistry(instruments), [instruments]);
  return <AssetsContext.Provider value={assets}>{children}</AssetsContext.Provider>;
}

export function useAssets(): AssetRegistry {
  const assets = useContext(AssetsContext);
  if (!assets) throw new Error("useAssets must be used inside AssetsProvider");
  return assets;
}
