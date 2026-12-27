import type { AssetClass } from "./types";

export const stockAssetClass: AssetClass = {
  labelBy: "symbol",
  supportsDividends: true,
  importable: true,
  withoutQuote: "omit",
  dailyQuote: false,
  quantity: {
    min: 1,
    minMessage: "Number of shares must be at least 1",
    unit: "shares",
    fractional: false,
    format: (quantity) => quantity.toLocaleString(),
    describe: (quantity) => `${quantity} shares`,
  },
  priceSuffix: "",
  copy: {
    quantityInput: "No. of Shares",
    priceInput: "Price Per Share (PKR)",
    totalQuantity: "Total Shares",
    transactionQuantity: "Number of Shares",
    unitPrice: "Price per Share",
    averageCost: "Average Cost",
    currentPrice: "Current Price",
    buy: "Buy Shares",
    sell: "Sell Shares",
    perUnit: "",
  },
};
