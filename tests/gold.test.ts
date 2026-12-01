import {
  calculateBuyPerformance,
  calculateGoldPerformance,
  calculateSellPerformance,
} from "@/actions/portfolioPerformance/helpers";
import {
  calculateSectorAllocation,
  calculateStockAllocation,
} from "@/app/portfolio/[portfolioId]/components/Allocation/utils/allocationCalculation";
import type { StockPerformance } from "@/db/schema";
import { parseTransactionsAIResponse } from "@/lib/ai/helpers";
import { stockTransactionSchema, transactionSchema } from "@/types/transactionTypes";
import { GOLD_NAME, GOLD_SYMBOL } from "@/utils/constants/gold";
import { exportTransactionsToCSV } from "@/utils/helpers/exportTransactionsHelpers";
import { isValidPortfolioSymbol, isValidStockSymbol } from "@/utils/helpers/helpers";
import assert from "node:assert/strict";
import { test } from "node:test";

const trade = {
  type: "buy",
  portfolioId: 1,
  transactionDate: "2026-12-01",
  stockSymbol: GOLD_SYMBOL,
  numberOfShares: 0.125,
  pricePerShare: 400_000.5,
  isCommissionPercentage: false,
} as const;

const emptyPerformance: StockPerformance = {
  id: 1,
  userId: "user",
  portfolioId: trade.portfolioId,
  stockSymbol: GOLD_SYMBOL,
  averageCost: 0,
  totalShares: 0,
  totalCost: 0,
  totalDividends: 0,
  realizedProfit: 0,
  commissionAndTaxes: 0,
  totalInflow: 0,
  totalOutflow: 0,
  createdAt: new Date(),
  updatedAt: new Date(),
};

test("manual gold buys and sells accept positive fractions but reject dividends", () => {
  const buy = transactionSchema.parse({ ...trade, stockSymbol: " xau ", numberOfShares: "0.125" });
  assert.equal(buy.stockSymbol, GOLD_SYMBOL);
  assert.equal(buy.numberOfShares, 0.125);
  assert.equal(transactionSchema.parse({ ...trade, type: "sell" }).type, "sell");
  assert.equal(transactionSchema.safeParse({ ...trade, numberOfShares: 0 }).success, false);
  assert.equal(transactionSchema.safeParse({ ...trade, pricePerShare: 0 }).success, false);
  assert.equal(transactionSchema.safeParse({ ...trade, type: "dividend", dividendPerShare: 10 }).success, false);
});

test("Gold is protected as a portfolio symbol while stock validation and import stay stock-only", () => {
  const stockTrade = { ...trade, stockSymbol: "OGDC", numberOfShares: 1 };
  assert.equal(isValidPortfolioSymbol(GOLD_SYMBOL), true);
  assert.equal(isValidStockSymbol(GOLD_SYMBOL), false);
  assert.equal(stockTransactionSchema.safeParse(trade).success, false);
  assert.equal(transactionSchema.safeParse({ ...stockTrade, numberOfShares: 0.125 }).success, false);
  assert.equal(stockTransactionSchema.safeParse(stockTrade).success, true);
  const row = { t: "buy", d: "2026-12-01", icp: "false", n: "1", p: "100", dp: null, ct: null, nt: null };
  assert.deepEqual(
    parseTransactionsAIResponse([
      { ...row, s: " xau " },
      { ...row, s: "OGDC" },
    ]).map((tx) => tx.stockSymbol),
    ["OGDC"]
  );
});

test("Gold uses an observed PKR/tola quote and stays in allocation at cost when the quote is missing", () => {
  const buy = transactionSchema.parse(trade);
  assert.equal(buy.type, "buy");
  const position = { ...emptyPerformance, ...calculateBuyPerformance(emptyPerformance, { ...buy, id: 1 }) };
  const quoted = calculateGoldPerformance(position, {
    symbol: GOLD_SYMBOL,
    price: 420_000,
    previousClose: 410_000,
    updatedAt: new Date("2026-12-01T00:00:00Z"),
  });
  assert.equal(quoted.currentValue, 52_500);
  assert.equal(quoted.todayPnL, 1_250);
  assert.equal(quoted.goldPriceDate, "2026-12-01");
  const unquoted = calculateGoldPerformance(position);
  assert.equal(unquoted.currentValue, position.totalCost);
  assert.equal(unquoted.goldPriceDate, null);
  assert.equal(unquoted.todayPnL, null);
  const filters = { view: "value", viewMode: "stocks", etfExpanded: false } as const;
  assert.equal(calculateStockAllocation([unquoted], filters).data[0].name, GOLD_NAME);
  assert.equal(calculateSectorAllocation([unquoted], [], filters).data[0].sectorName, "Gold");
});

test("a full sale clears fractional rounding residue", () => {
  const sell = transactionSchema.parse({ ...trade, type: "sell", numberOfShares: 0.3 });
  assert.equal(sell.type, "sell");
  const position = { ...emptyPerformance, totalShares: Math.fround(0.1) + Math.fround(0.2), averageCost: 400_000 };
  const sold = calculateSellPerformance(position, { ...sell, id: 1, numberOfShares: Math.fround(0.3) });
  assert.equal(sold.totalShares, 0);
  assert.equal(sold.totalCost, 0);
});

test("CSV identifies tola and retains existing stock-only columns", () => {
  const gold = { ...transactionSchema.parse(trade), id: 1 };
  const stock = { ...transactionSchema.parse({ ...trade, stockSymbol: "OGDC", numberOfShares: 4 }), id: 2 };
  const mixed = exportTransactionsToCSV([gold, stock], { currencyFormat: "raw" });
  assert.match(mixed, /"Quantity","Unit","Price per Unit \(PKR\)"/);
  assert.match(mixed, /"XAU","0.125","tola","400000.5"/);
  assert.match(mixed, /"OGDC","4","shares"/);
  assert.match(exportTransactionsToCSV([stock]), /"Number of Shares","Price per Share"/);
});
