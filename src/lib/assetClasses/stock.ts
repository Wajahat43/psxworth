import { STOCKS_INFO } from "@/utils/constants/stockSymbols";
import type { AssetClass } from "./types";

const stocksBySymbol = new Map(STOCKS_INFO.map((stock) => [stock.symbol, stock]));

export const stockAssetClass: AssetClass = {
  id: "stock",
  has: (symbol) => stocksBySymbol.has(symbol),
  options: STOCKS_INFO,
  label: (symbol) => symbol,
  name: (symbol) => stocksBySymbol.get(symbol)?.name ?? symbol,
  sectorName: (symbol, stocksInfo) => stocksInfo.find((info) => info.symbol === symbol)?.sectorName,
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
