import type { AssetRegistry } from "@/lib/assetClasses";
import { LocalDate, coerceLocalDateSchema } from "@/types/localDate";
import { MAXIMUM_NUMBER_VALUE } from "@/utils/constants/constants";
import { createPositiveNumberSchema } from "@/utils/helpers/zodHelpers";
import { z } from "zod";

// Common properties shared across all transaction types
const baseTransactionSchema = z.object({
  portfolioId: z.coerce.number(),
  transactionDate: coerceLocalDateSchema,
  stockSymbol: z
    .string()
    .trim()
    .min(1, {
      message: "Stock symbol is required",
    })
    .transform((val) => val.toUpperCase()),
  commissionAndTaxes: z.coerce.number().max(MAXIMUM_NUMBER_VALUE).optional(),

  isCommissionPercentage: z.union([
    z.boolean(),
    z.enum(["true", "false"]).transform((val) => val === "true"),
    z.enum(["0", "1"]).transform((val) => val === "1"),
  ]),
  note: z.string().optional(),
  numberOfShares: createPositiveNumberSchema({
    fieldName: "Number of shares",
    max: MAXIMUM_NUMBER_VALUE,
  }),
});

// Buy transaction specific properties
export const buyTransactionSchema = baseTransactionSchema.extend({
  type: z.literal("buy"),
  pricePerShare: createPositiveNumberSchema({
    fieldName: "Price per share",
    max: MAXIMUM_NUMBER_VALUE,
    min: 0,
  }),
});

// Sell transaction specific properties
export const sellTransactionSchema = baseTransactionSchema.extend({
  type: z.literal("sell"),
  pricePerShare: createPositiveNumberSchema({
    fieldName: "Price per share",
    max: MAXIMUM_NUMBER_VALUE,
    min: 0,
  }),
});

// Dividend transaction specific properties
export const dividendTransactionSchema = baseTransactionSchema.extend({
  type: z.literal("dividend"),
  dividendPerShare: createPositiveNumberSchema({
    fieldName: "Dividend per share",
    max: MAXIMUM_NUMBER_VALUE,
    min: 0,
  }),
});

export function createTransactionSchemas(assets: AssetRegistry) {
  const listedSymbol = {
    stockSymbol: baseTransactionSchema.shape.stockSymbol.refine(assets.has, { message: "Invalid stock symbol" }),
  };
  const transactionSchema = z
    .discriminatedUnion("type", [
      buyTransactionSchema.extend(listedSymbol),
      sellTransactionSchema.extend(listedSymbol),
      dividendTransactionSchema.extend(listedSymbol),
    ])
    .superRefine((transaction, ctx) => {
      const { name, assetClass } = assets.get(transaction.stockSymbol);
      if (transaction.type === "dividend" && !assetClass.supportsDividends) {
        ctx.addIssue({ code: "custom", path: ["type"], message: `${name} does not pay dividends` });
      }
      if (transaction.numberOfShares <= 0 || transaction.numberOfShares < assetClass.quantity.min) {
        ctx.addIssue({ code: "custom", path: ["numberOfShares"], message: assetClass.quantity.minMessage });
      }
    });

  const importTransactionSchema = transactionSchema.refine(
    ({ stockSymbol }) => assets.get(stockSymbol).assetClass.importable,
    { path: ["stockSymbol"], message: "This holding cannot be imported" }
  );

  return { transactionSchema, importTransactionSchema };
}

// Types
export type BuyTransactionSchemaType = z.infer<typeof buyTransactionSchema>;
export type BuyTransaction = BuyTransactionSchemaType & {
  id: number;
};
export type SellTransactionSchemaType = z.infer<typeof sellTransactionSchema>;
export type SellTransaction = SellTransactionSchemaType & {
  id: number;
};

export type DividendTransactionSchemaType = z.infer<typeof dividendTransactionSchema>;
export type DividendTransaction = DividendTransactionSchemaType & {
  id: number;
};

export type TransactionSchemaType = z.infer<ReturnType<typeof createTransactionSchemas>["transactionSchema"]>;
export type Transaction = TransactionSchemaType & {
  id: number;
};

export type { LocalDate };
