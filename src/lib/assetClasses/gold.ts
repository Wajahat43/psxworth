import type { AssetClass } from "./types";

const formatWeight = (weight: number) => `${weight.toLocaleString(undefined, { maximumSignificantDigits: 7 })} tola`;

export const goldAssetClass: AssetClass = {
  labelBy: "name",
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
