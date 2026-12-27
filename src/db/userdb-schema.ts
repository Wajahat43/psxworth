import { boolean, date, integer, numeric, pgEnum, pgTable, text, timestamp, unique } from "drizzle-orm/pg-core";

export const transactionCreationSource = pgEnum("transaction_creation_source", ["manual", "payout"]);

export const portfolioTable = pgTable("portfolioTable", {
  id: integer("id").primaryKey().generatedByDefaultAsIdentity(),
  title: text("title").notNull(),
  userId: text("user_id").notNull(),
  backgroundColor: text("background_color").notNull(),
  emoji: text("emoji").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true, mode: "date" }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true, mode: "date" }).notNull().defaultNow(),
});

export const transactionTable = pgTable("transactionTable", {
  id: integer("id").primaryKey().generatedByDefaultAsIdentity(),
  userId: text("user_id").notNull(),
  portfolioId: integer("portfolio_id")
    .notNull()
    .references(() => portfolioTable.id, { onDelete: "cascade" }),
  type: text("type", { enum: ["buy", "sell", "dividend"] }).notNull(),
  transactionDate: date("transaction_date", { mode: "string" }).notNull(),
  stockSymbol: text("stock_symbol").notNull(),
  numberOfShares: numeric("number_of_shares", { mode: "number" }).notNull(),
  pricePerShare: numeric("price_per_share", { mode: "number" }),
  dividendPerShare: numeric("dividend_per_share", { mode: "number" }),
  commissionAndTaxes: numeric("commission_and_taxes", { mode: "number" }),
  isCommissionPercentage: boolean("is_commission_percentage").notNull(),
  note: text("note"),
  creationSource: transactionCreationSource("creation_source").notNull().default("manual"),
  createdAt: timestamp("created_at", { withTimezone: true, mode: "date" }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true, mode: "date" }).notNull().defaultNow(),
});

export const stockPerformanceTable = pgTable(
  "stockPerformance",
  {
    id: integer("id").primaryKey().generatedByDefaultAsIdentity(),
    userId: text("user_id").notNull(),
    portfolioId: integer("portfolio_id")
      .notNull()
      .references(() => portfolioTable.id, { onDelete: "cascade" }),
    stockSymbol: text("stock_symbol").notNull(),
    averageCost: numeric("average_cost", { mode: "number" }).notNull().default(0),
    totalShares: numeric("total_shares", { mode: "number" }).notNull().default(0),
    totalCost: numeric("total_cost", { mode: "number" }).notNull().default(0),
    totalDividends: numeric("total_dividends", { mode: "number" }).notNull().default(0),
    realizedProfit: numeric("realized_profit", { mode: "number" }).notNull().default(0),
    commissionAndTaxes: numeric("tax_and_broker_fee", { mode: "number" }).notNull().default(0),
    totalInflow: numeric("total_inflow", { mode: "number" }).notNull().default(0),
    totalOutflow: numeric("total_outflow", { mode: "number" }).notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "date" }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true, mode: "date" }).notNull().defaultNow(),
  },
  (table) => [unique().on(table.portfolioId, table.stockSymbol)]
);

export type UserPortfolio = typeof portfolioTable.$inferSelect;
export type UserTransaction = typeof transactionTable.$inferSelect;
export type UserStockPerformance = typeof stockPerformanceTable.$inferSelect;
export type Portfolio = UserPortfolio;
export type Transaction = UserTransaction;
export type StockPerformance = UserStockPerformance;
