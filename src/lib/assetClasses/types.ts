export type AssetType = "stock" | "gold" | "fund";

export interface Instrument {
  symbol: string;
  assetType: AssetType;
  name: string;
  sector: string | null;
  issuer: string | null;
  category: string | null;
  isETF: boolean;
}

export interface Asset {
  symbol: string;
  name: string;
  label: string;
  shortLabel: string;
  description: string;
  searchText: string;
  sector: string | undefined;
  isETF: boolean;
  assetClass: AssetClass;
}

export interface AssetClass {
  labelBy: "symbol" | "name";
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
