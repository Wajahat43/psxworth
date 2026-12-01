import { assetClassFor, isPortfolioSymbol } from "@/lib/assetClasses";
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
    .transform((val) => val.toUpperCase())
    .refine(isPortfolioSymbol, {
      message: "Invalid stock symbol",
    }),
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

export const transactionSchema = z
  .discriminatedUnion("type", [buyTransactionSchema, sellTransactionSchema, dividendTransactionSchema])
  .superRefine((transaction, ctx) => {
    const assetClass = assetClassFor(transaction.stockSymbol);
    if (transaction.type === "dividend" && !assetClass.supportsDividends) {
      ctx.addIssue({
        code: "custom",
        path: ["type"],
        message: `${assetClass.name(transaction.stockSymbol)} does not pay dividends`,
      });
    }
    if (Math.fround(transaction.numberOfShares) <= 0 || transaction.numberOfShares < assetClass.quantity.min) {
      ctx.addIssue({ code: "custom", path: ["numberOfShares"], message: assetClass.quantity.minMessage });
    }
  });

export const importTransactionSchema = transactionSchema.refine(
  ({ stockSymbol }) => assetClassFor(stockSymbol).importable,
  { path: ["stockSymbol"], message: "This holding cannot be imported" }
);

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
