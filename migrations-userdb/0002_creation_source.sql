DO $$ BEGIN
	CREATE TYPE "public"."transaction_creation_source" AS ENUM('manual', 'payout');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;--> statement-breakpoint
ALTER TABLE "transactionTable" ADD COLUMN IF NOT EXISTS "creation_source" "transaction_creation_source" DEFAULT 'manual' NOT NULL;--> statement-breakpoint
ALTER TABLE "transactionTable" ALTER COLUMN "creation_source" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "transactionTable" ALTER COLUMN "creation_source" SET DATA TYPE "transaction_creation_source" USING "creation_source"::text::"transaction_creation_source";--> statement-breakpoint
ALTER TABLE "transactionTable" ALTER COLUMN "creation_source" SET DEFAULT 'manual';
