import { stockAssetClass } from "./stock";
import type { AssetClass, AssetOption } from "./types";

export type { AssetClass, AssetOption } from "./types";

const ASSET_CLASSES: readonly AssetClass[] = [stockAssetClass];

export function findAssetClass(symbol: string): AssetClass | undefined {
  return ASSET_CLASSES.find((assetClass) => assetClass.has(symbol));
}

export function assetClassFor(symbol: string): AssetClass {
  return findAssetClass(symbol) ?? stockAssetClass;
}

export function isPortfolioSymbol(symbol: string): boolean {
  return findAssetClass(symbol) !== undefined;
}

export const ASSET_OPTIONS: AssetOption[] = ASSET_CLASSES.flatMap((assetClass) => assetClass.options);
