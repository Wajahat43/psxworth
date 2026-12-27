import { fundAssetClass } from "./fund";
import { goldAssetClass } from "./gold";
import { stockAssetClass } from "./stock";
import type { Asset, AssetClass, AssetType, Instrument } from "./types";

const ASSET_CLASSES: Record<AssetType, AssetClass> = {
  fund: fundAssetClass,
  gold: goldAssetClass,
  stock: stockAssetClass,
};

export const ASSET_TYPES: AssetType[] = ["gold", "stock", "fund"];

const SHORT_LABEL_LENGTH = 22;

export interface AssetRegistry {
  assets: readonly Asset[];
  has(symbol: string): boolean;
  get(symbol: string): Asset;
}

function shortenLabel(label: string): string {
  if (label.length <= SHORT_LABEL_LENGTH) return label;
  const half = Math.floor((SHORT_LABEL_LENGTH - 1) / 2);
  return `${label.slice(0, half).trimEnd()}…${label.slice(-half).trimStart()}`;
}

function toAsset(instrument: Instrument): Asset {
  const assetClass = ASSET_CLASSES[instrument.assetType];
  const { symbol, name, issuer, category } = instrument;
  const label = assetClass.labelBy === "name" ? name : symbol;
  const details = [category, issuer].filter((detail) => detail !== null);
  return {
    symbol,
    name,
    label,
    shortLabel: shortenLabel(label),
    description: assetClass.labelBy === "symbol" ? name : details.join(" · ") || symbol,
    searchText: [symbol, name, ...details].join(" ").toLowerCase(),
    sector: instrument.sector ?? category ?? "Unknown",
    isETF: instrument.isETF,
    assetClass,
  };
}

const unlistedAsset = (symbol: string): Asset => ({
  symbol,
  name: symbol,
  label: symbol,
  shortLabel: shortenLabel(symbol),
  description: symbol,
  searchText: symbol.toLowerCase(),
  sector: undefined,
  isETF: false,
  assetClass: stockAssetClass,
});

export function createAssetRegistry(instruments: readonly Instrument[]): AssetRegistry {
  const assets = ASSET_TYPES.flatMap((assetType) =>
    instruments
      .filter((instrument) => instrument.assetType === assetType)
      .map(toAsset)
      .sort((a, b) => a.label.localeCompare(b.label))
  );
  const bySymbol = new Map(assets.map((asset) => [asset.symbol, asset]));

  return {
    assets,
    has: (symbol) => bySymbol.has(symbol),
    get: (symbol) => bySymbol.get(symbol) ?? unlistedAsset(symbol),
  };
}

export function searchAssets(assets: readonly Asset[], query: string): Asset[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  return assets.filter(({ searchText }) => words.every((word) => searchText.includes(word)));
}
