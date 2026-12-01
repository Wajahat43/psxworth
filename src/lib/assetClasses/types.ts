import type { StockInfo } from "@/types/stocksTypes";

export interface AssetOption {
  symbol: string;
  name: string;
}

export interface AssetClass {
  id: string;
  has(symbol: string): boolean;
  options: readonly AssetOption[];
  label(symbol: string): string;
  name(symbol: string): string;
  sectorName(symbol: string, stocksInfo: readonly StockInfo[]): string | undefined;
  supportsDividends: boolean;
  importable: boolean;
  withoutQuote: "omit" | "cost";
  dailyQuote: boolean;
  quoteNote?: string;
  formHint?: string;
  quantity: {
    min: number;
    minMessage: string;
    unit: string;
    fractional: boolean;
    format(quantity: number): string;
    describe(quantity: number): string;
  };
  priceSuffix: string;
  copy: {
    quantityInput: string;
    priceInput: string;
    totalQuantity: string;
    transactionQuantity: string;
    unitPrice: string;
    averageCost: string;
    currentPrice: string;
    buy: string;
    sell: string;
    perUnit: string;
  };
}
