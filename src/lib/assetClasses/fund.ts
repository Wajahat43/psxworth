import type { AssetClass } from "./types";

const formatUnits = (units: number) => units.toLocaleString(undefined, { maximumFractionDigits: 4 });

export const fundAssetClass: AssetClass = {
  labelBy: "name",
  supportsDividends: true,
  importable: false,
  withoutQuote: "cost",
  dailyQuote: true,
  quoteNote: "Daily NAV published by MUFAP",
  formHint: "Portfolio values use the daily NAV. Enter the units and the price per unit from your fund statement.",
  quantity: {
    min: 0,
    minMessage: "Enter a positive number of units",
    unit: "units",
    fractional: true,
    format: formatUnits,
    describe: (units) => `${formatUnits(units)} units`,
  },
  priceSuffix: "",
  copy: {
    quantityInput: "No. of Units",
    priceInput: "Price Per Unit (PKR)",
    totalQuantity: "Total Units",
    transactionQuantity: "Number of Units",
    unitPrice: "Price per Unit",
    averageCost: "Average Cost",
    currentPrice: "Current NAV",
    buy: "Buy Units",
    sell: "Sell Units",
    perUnit: " per unit",
  },
};
