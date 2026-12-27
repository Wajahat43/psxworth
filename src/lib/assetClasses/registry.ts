import { goldAssetClass } from "./gold";
import { stockAssetClass } from "./stock";
import type { Asset, AssetClass, AssetType, Instrument } from "./types";

const ASSET_CLASSES: Record<AssetType, AssetClass> = {
  gold: goldAssetClass,
  stock: stockAssetClass,
};

export const ASSET_TYPES: AssetType[] = ["gold", "stock"];

export interface AssetRegistry {
  assets: readonly Asset[];
  has(symbol: string): boolean;
  get(symbol: string): Asset;
}

function toAsset(instrument: Instrument): Asset {
  const assetClass = ASSET_CLASSES[instrument.assetType];
  return {
    symbol: instrument.symbol,
    name: instrument.name,
    label: assetClass.labelBy === "name" ? instrument.name : instrument.symbol,
    sector: instrument.sector ?? "Unknown",
    isETF: instrument.isETF,
    assetClass,
  };
}

const unlistedAsset = (symbol: string): Asset => ({
  symbol,
  name: symbol,
  label: symbol,
  sector: undefined,
  isETF: false,
  assetClass: stockAssetClass,
});

export function createAssetRegistry(instruments: readonly Instrument[]): AssetRegistry {
  const assets = [...instruments]
    .sort(
      (a, b) => ASSET_TYPES.indexOf(a.assetType) - ASSET_TYPES.indexOf(b.assetType) || a.symbol.localeCompare(b.symbol)
    )
    .map(toAsset);
  const bySymbol = new Map(assets.map((asset) => [asset.symbol, asset]));

  return {
    assets,
    has: (symbol) => bySymbol.has(symbol),
    get: (symbol) => bySymbol.get(symbol) ?? unlistedAsset(symbol),
  };
}
