ALTER TABLE "stockPerformance" ALTER COLUMN "average_cost" SET DATA TYPE numeric USING "average_cost"::text::numeric;--> statement-breakpoint
ALTER TABLE "stockPerformance" ALTER COLUMN "total_shares" SET DATA TYPE numeric USING "total_shares"::text::numeric;--> statement-breakpoint
ALTER TABLE "stockPerformance" ALTER COLUMN "total_cost" SET DATA TYPE numeric USING "total_cost"::text::numeric;--> statement-breakpoint
ALTER TABLE "stockPerformance" ALTER COLUMN "total_dividends" SET DATA TYPE numeric USING "total_dividends"::text::numeric;--> statement-breakpoint
ALTER TABLE "stockPerformance" ALTER COLUMN "realized_profit" SET DATA TYPE numeric USING "realized_profit"::text::numeric;--> statement-breakpoint
ALTER TABLE "stockPerformance" ALTER COLUMN "tax_and_broker_fee" SET DATA TYPE numeric USING "tax_and_broker_fee"::text::numeric;--> statement-breakpoint
ALTER TABLE "stockPerformance" ALTER COLUMN "total_inflow" SET DATA TYPE numeric USING "total_inflow"::text::numeric;--> statement-breakpoint
ALTER TABLE "stockPerformance" ALTER COLUMN "total_outflow" SET DATA TYPE numeric USING "total_outflow"::text::numeric;--> statement-breakpoint
ALTER TABLE "transactionTable" ALTER COLUMN "number_of_shares" SET DATA TYPE numeric USING "number_of_shares"::text::numeric;--> statement-breakpoint
ALTER TABLE "transactionTable" ALTER COLUMN "price_per_share" SET DATA TYPE numeric USING "price_per_share"::text::numeric;--> statement-breakpoint
ALTER TABLE "transactionTable" ALTER COLUMN "dividend_per_share" SET DATA TYPE numeric USING "dividend_per_share"::text::numeric;--> statement-breakpoint
ALTER TABLE "transactionTable" ALTER COLUMN "commission_and_taxes" SET DATA TYPE numeric USING "commission_and_taxes"::text::numeric;