import type { AssetClass } from "./types";

const GOLD_SYMBOL = "XAU";
const GOLD_NAME = "Gold (24K)";

const formatWeight = (weight: number) => `${weight.toLocaleString(undefined, { maximumSignificantDigits: 7 })} tola`;

export const goldAssetClass: AssetClass = {
  id: "gold",
  has: (symbol) => symbol === GOLD_SYMBOL,
  options: [{ symbol: GOLD_SYMBOL, name: GOLD_NAME }],
  label: () => GOLD_NAME,
  name: () => GOLD_NAME,
  sectorName: () => "Gold",
  supportsDividends: false,
  importable: false,
  withoutQuote: "cost",
  dailyQuote: true,
  quoteNote: "Daily international 24K reference price",
  formHint: "Portfolio values use a daily international 24K reference price. Enter the price you paid or received.",
  quantity: {
    min: 0,
    minMessage: "Enter a positive weight in tola",
    unit: "tola",
    fractional: true,
    format: formatWeight,
    describe: formatWeight,
  },
  priceSuffix: " PKR/tola",
  copy: {
    quantityInput: "Weight (tola)",
    priceInput: "Price (PKR per tola)",
    totalQuantity: "Weight",
    transactionQuantity: "Weight",
    unitPrice: "Price (PKR per tola)",
    averageCost: "Average Cost (PKR/tola)",
    currentPrice: "Reference Price (PKR/tola)",
    buy: "Buy Gold",
    sell: "Sell Gold",
    perUnit: " per tola",
  },
};
