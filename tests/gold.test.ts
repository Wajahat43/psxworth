import {
  calculateBuyPerformance,
  calculateHoldingPerformance,
  calculateSellPerformance,
} from "@/actions/portfolioPerformance/helpers";
import { calculateSectorAllocation } from "@/app/portfolio/[portfolioId]/components/Allocation/utils/allocationCalculation";
import type { StockPerformance } from "@/db/schema";
import { createAssetRegistry, searchAssets } from "@/lib/assetClasses";
import { createTransactionSchemas } from "@/types/transactionTypes";
import { exportTransactionsToCSV } from "@/utils/helpers/exportTransactionsHelpers";
import assert from "node:assert/strict";
import { test } from "node:test";

const GOLD_SYMBOL = "XAU";
const assets = createAssetRegistry([
  {
    symbol: GOLD_SYMBOL,
    assetType: "gold",
    name: "Gold (24K)",
    sector: "Gold",
    issuer: null,
    category: null,
    isETF: false,
  },
  {
    symbol: "OGDC",
    assetType: "stock",
    name: "Oil & Gas Development Company",
    sector: "OIL & GAS",
    issuer: null,
    category: null,
    isETF: false,
  },
  ...["Debt", "Equity"].map((plan) => ({
    symbol: `MUFAP-${plan}`,
    assetType: "fund" as const,
    name: `UBL Retirement Saving Fund - ${plan}`,
    sector: null,
    issuer: "UBL Fund Managers Limited",
    category: `VPS-${plan}`,
    isETF: false,
  })),
]);
const { transactionSchema, importTransactionSchema } = createTransactionSchemas(assets);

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

test("stocks reject fractional quantities, and gold rejects dividends and bulk import", () => {
  assert.equal(transactionSchema.parse({ ...trade, stockSymbol: " xau " }).stockSymbol, GOLD_SYMBOL);
  assert.equal(transactionSchema.safeParse({ ...trade, type: "dividend", dividendPerShare: 10 }).success, false);
  assert.equal(transactionSchema.safeParse({ ...trade, stockSymbol: "OGDC" }).success, false);
  assert.equal(importTransactionSchema.safeParse(trade).success, false);
  assert.equal(transactionSchema.safeParse({ ...trade, stockSymbol: "NOPE", numberOfShares: 4 }).success, false);
});

test("gold is valued at the latest quote, and at cost when no quote exists", () => {
  const buy = transactionSchema.parse(trade);
  assert.ok(buy.type === "buy");
  const position = { ...emptyPerformance, ...calculateBuyPerformance(emptyPerformance, { ...buy, id: 1 }) };

  const quoted = calculateHoldingPerformance(
    position,
    { symbol: GOLD_SYMBOL, price: 420_000, updatedAt: new Date("2026-12-01T00:00:00Z") },
    410_000,
    assets
  );
  assert.equal(quoted?.currentValue, 52_500);
  assert.equal(quoted?.todayPnL, 1_250);

  const unquoted = calculateHoldingPerformance(position, undefined, undefined, assets);
  assert.ok(unquoted);
  assert.equal(unquoted.currentValue, position.totalCost);
  assert.equal(unquoted.todayPnL, null);
  const filters = { view: "value", viewMode: "stocks", etfExpanded: false } as const;
  assert.equal(calculateSectorAllocation([unquoted], assets, filters).data[0].sectorName, "Gold");
});

test("a full sale clears floating-point rounding residue", () => {
  const sell = transactionSchema.parse({ ...trade, type: "sell", numberOfShares: 0.3 });
  assert.ok(sell.type === "sell");
  const position = { ...emptyPerformance, totalShares: 0.1 + 0.2, averageCost: 400_000 };
  const sold = calculateSellPerformance(position, { ...sell, id: 1, numberOfShares: 0.3 });
  assert.equal(sold.totalShares, 0);
  assert.equal(sold.totalCost, 0);
});

test("CSV export keeps the old columns unless the portfolio holds gold", () => {
  const gold = { ...transactionSchema.parse(trade), id: 1 };
  const stock = { ...transactionSchema.parse({ ...trade, stockSymbol: "OGDC", numberOfShares: 4 }), id: 2 };
  assert.match(
    exportTransactionsToCSV([gold, stock], assets, { currencyFormat: "raw" }),
    /"XAU","Gold \(24K\)","0.125","tola","400000.5"/
  );
  assert.match(exportTransactionsToCSV([stock], assets), /"Number of Shares","Price per Share"/);
});

test("a held symbol missing from the instruments table is still valued as a stock", () => {
  const position = { ...emptyPerformance, stockSymbol: "DELISTED", totalShares: 10, totalCost: 100, averageCost: 10 };
  const quote = { symbol: "DELISTED", price: 12, updatedAt: new Date("2026-12-01T00:00:00Z") };
  assert.equal(calculateHoldingPerformance(position, quote, 11, assets)?.currentValue, 120);
  assert.equal(assets.get("DELISTED").label, "DELISTED");
});

test("a fund is found by words from its name, house and category, and its plans stay distinguishable", () => {
  const found = searchAssets(assets.assets, "ubl equity vps");
  assert.deepEqual(
    found.map(({ symbol }) => symbol),
    ["MUFAP-Equity"]
  );
  assert.notEqual(assets.get("MUFAP-Equity").shortLabel, assets.get("MUFAP-Debt").shortLabel);
  assert.equal(found[0].sector, "VPS-Equity");
});
