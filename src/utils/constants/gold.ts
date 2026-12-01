export const GOLD_SYMBOL = "XAU";
export const GOLD_NAME = "Gold (24K)";

export function isGold(symbol: string | null | undefined): boolean {
  return symbol?.trim().toUpperCase() === GOLD_SYMBOL;
}

export function portfolioSymbolLabel(symbol: string): string {
  return isGold(symbol) ? GOLD_NAME : symbol;
}

export function formatGoldWeight(weight: number): string {
  return `${weight.toLocaleString(undefined, { maximumSignificantDigits: 7 })} tola`;
}

export function isValidGoldPrice(price: number | null | undefined): price is number {
  return typeof price === "number" && Number.isFinite(price) && price > 0;
}
