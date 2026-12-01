import { LocalDate, coerceLocalDateSchema } from "@/types/localDate";
import { MAXIMUM_NUMBER_VALUE } from "@/utils/constants/constants";
import { isGold } from "@/utils/constants/gold";
import { isValidStockSymbol, isValidPortfolioSymbol } from "@/utils/helpers/helpers";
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
      message: "Symbol is required",
    })
    .transform((val) => val.toUpperCase())
    .refine(isValidPortfolioSymbol, {
      message: "Invalid symbol",
    }),
  commissionAndTaxes: z.coerce.number().max(MAXIMUM_NUMBER_VALUE).optional(),

  isCommissionPercentage: z.union([
    z.boolean(),
    z.enum(["true", "false"]).transform((val) => val === "true"),
    z.enum(["0", "1"]).transform((val) => val === "1"),
  ]),
  note: z.string().optional(),
  numberOfShares: createPositiveNumberSchema({
    fieldName: "Quantity",
    max: MAXIMUM_NUMBER_VALUE,
  }),
});

// Buy transaction specific properties
const buyTransactionFields = baseTransactionSchema.extend({
  type: z.literal("buy"),
  pricePerShare: createPositiveNumberSchema({
    fieldName: "Price per share",
    max: MAXIMUM_NUMBER_VALUE,
    min: 0,
  }),
});

// Sell transaction specific properties
const sellTransactionFields = baseTransactionSchema.extend({
  type: z.literal("sell"),
  pricePerShare: createPositiveNumberSchema({
    fieldName: "Price per share",
    max: MAXIMUM_NUMBER_VALUE,
    min: 0,
  }),
});

// Dividend transaction specific properties
const dividendTransactionFields = baseTransactionSchema.extend({
  type: z.literal("dividend"),
  dividendPerShare: createPositiveNumberSchema({
    fieldName: "Dividend per share",
    max: MAXIMUM_NUMBER_VALUE,
    min: 0,
  }),
});

// Combined transaction schema as a discriminated union
const transactionFieldsSchema = z.discriminatedUnion("type", [
  buyTransactionFields,
  sellTransactionFields,
  dividendTransactionFields,
]);

function validateTransactionFields(transaction: z.infer<typeof transactionFieldsSchema>, ctx: z.RefinementCtx) {
  if (isGold(transaction.stockSymbol)) {
    if (transaction.type === "dividend") {
      ctx.addIssue({ code: "custom", path: ["stockSymbol"], message: "Gold does not pay dividends" });
      return;
    }
    if (Math.fround(transaction.numberOfShares) <= 0) {
      ctx.addIssue({ code: "custom", path: ["numberOfShares"], message: "Enter a positive weight in tola" });
    }
    if (Math.fround(transaction.pricePerShare) <= 0) {
      ctx.addIssue({ code: "custom", path: ["pricePerShare"], message: "Enter a positive price per tola" });
    }
  } else if (transaction.numberOfShares < 1) {
    ctx.addIssue({ code: "custom", path: ["numberOfShares"], message: "Enter at least one share" });
  }
}

export const buyTransactionSchema = buyTransactionFields.superRefine(validateTransactionFields);
export const sellTransactionSchema = sellTransactionFields.superRefine(validateTransactionFields);
export const dividendTransactionSchema = dividendTransactionFields.superRefine(validateTransactionFields);
export const transactionSchema = transactionFieldsSchema.superRefine(validateTransactionFields);

export const stockTransactionSchema = transactionSchema.refine(({ stockSymbol }) => isValidStockSymbol(stockSymbol), {
  path: ["stockSymbol"],
  message: "Select a PSX stock",
});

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

export type TransactionSchemaType = z.infer<typeof transactionSchema>;
export type Transaction = TransactionSchemaType & {
  id: number;
};

export type { LocalDate };
