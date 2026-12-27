"use server";

import {
  calculateStockPerformance,
  updateMultiplePerformances,
} from "@/actions/portfolioPerformance/portfolioPerformance";
import { getPostHogServer } from "@/app/posthog-server";
import { db } from "@/db";
import { portfolioTable, transactionTable } from "@/db/schema";
import { createTracedModel } from "@/lib/ai/aiClient";
import { parseTransactionsAIResponse } from "@/lib/ai/helpers";
import { TRANSACTION_PARSER_SYSTEM_PROMPT } from "@/lib/ai/prompts";
import { transactionsAISchema } from "@/lib/ai/schema";
import { getAssets } from "@/lib/assetClasses/server";
import { createTransactionSchemas, Transaction, TransactionSchemaType } from "@/types";
import { MULTIPLE_TRANSACTIONS_CREATED, TRANSACTION_CREATED, TRANSACTION_DELETED } from "@/utils/posthog/events";
import { generateObject } from "ai";
import "dotenv/config";
import { and, asc, eq } from "drizzle-orm";
import { unstable_cache, updateTag } from "next/cache";
import { createResponse } from "../utils";
import { ValidationError } from "../utils/errors";
import { requireAuth, withPortfolioOwnership, withErrorHandling } from "../utils/middleware";
import { sortTransactionsByDateAndType } from "./helpers";

type TransactionSchemas = ReturnType<typeof createTransactionSchemas>;

const getTransactionSchemas = async () => createTransactionSchemas(await getAssets());

const validateTransaction = (
  data: unknown,
  schema: TransactionSchemas[keyof TransactionSchemas]
): TransactionSchemaType => {
  const result = schema.safeParse(data);
  if (!result.success) {
    throw new ValidationError(result.error.issues[0].message);
  }
  return result.data;
};

export const createTransactionServer = withErrorHandling(async (transactionData: TransactionSchemaType) => {
  const userId = await requireAuth();
  const { transactionSchema } = await getTransactionSchemas();
  transactionData = validateTransaction(transactionData, transactionSchema);
  await withPortfolioOwnership(transactionData.portfolioId, userId);

  const formattedData = {
    ...transactionData,
    userId,
  };

  await db.transaction(async (tx) => {
    await tx
      .select({ id: portfolioTable.id })
      .from(portfolioTable)
      .where(eq(portfolioTable.id, formattedData.portfolioId))
      .for("update");

    await tx.insert(transactionTable).values(formattedData);
    await calculateStockPerformance(formattedData.portfolioId, formattedData.stockSymbol, tx);
  });

  updateTag(`${userId}-${transactionData.portfolioId}-transactions`);
  updateTag(`portfolio-${transactionData.portfolioId}-performance`);
  const posthog = getPostHogServer();
  posthog.capture(TRANSACTION_CREATED, {
    portfolio_id: transactionData.portfolioId,
    user_id: userId,
  });

  return createResponse.success("Transaction added successfully");
});

export const createMultipleTransactions = withErrorHandling(async (transactions: TransactionSchemaType[]) => {
  const userId = await requireAuth();
  if (!transactions || transactions.length === 0) {
    throw new ValidationError("No transactions provided");
  }

  const { importTransactionSchema } = await getTransactionSchemas();
  const validatedTransactions = transactions.map((transaction) =>
    validateTransaction(transaction, importTransactionSchema)
  );
  const portfolioId = validatedTransactions[0].portfolioId;
  await withPortfolioOwnership(portfolioId, userId);
  if (validatedTransactions.some((transaction) => transaction.portfolioId !== portfolioId)) {
    throw new ValidationError("Import transactions into one portfolio at a time");
  }

  const sortedTransactions = sortTransactionsByDateAndType(validatedTransactions);
  await db.transaction(async (tx) => {
    await tx
      .select({ id: portfolioTable.id })
      .from(portfolioTable)
      .where(eq(portfolioTable.id, portfolioId))
      .for("update");

    const formattedTransactions = sortedTransactions.map((t) => ({
      ...t,
      userId,
    }));

    await tx.insert(transactionTable).values(formattedTransactions);
    await updateMultiplePerformances(formattedTransactions as unknown as Transaction[], tx);
  });

  updateTag(`${userId}-${portfolioId}-transactions`);
  updateTag(`portfolio-${portfolioId}-performance`);

  const posthog = getPostHogServer();
  posthog.capture(MULTIPLE_TRANSACTIONS_CREATED, {
    portfolio_id: portfolioId,
    user_id: userId,
  });

  return createResponse.success("Transactions added successfully");
});

/**
 * Takes a raw string of transactions data and sends it to the AI
 * to parse it into a structured format according to the provided schema.
 * @param rawTransactions The raw string of transactions data
 * @returns A ServerFunctionResponse object with the parsed transactions data
 *          or an error message if the request was unsuccessful.
 */

export const parseRawTransactions = withErrorHandling(async (rawTransactions: string) => {
  const userId = await requireAuth();
  const model = createTracedModel("google/gemini-2.5-flash-lite", userId);

  const { object } = await generateObject({
    model,
    schema: transactionsAISchema,
    prompt: `${TRANSACTION_PARSER_SYSTEM_PROMPT}
    
    Parse the following transactions data: ${rawTransactions}`,
  });

  if (object && object.transactions) {
    const parsedTransactions = parseTransactionsAIResponse(object.transactions, await getAssets());

    return parsedTransactions;
  }

  throw new Error("Transactions Couldn't be parsed properly. Please check if your data is valid.");
});

const getTransactionsUncached = async (userId: string, portfolioId: number) => {
  await withPortfolioOwnership(portfolioId, userId);
  const transactions = await db
    .select()
    .from(transactionTable)
    .where(eq(transactionTable.portfolioId, portfolioId))
    .orderBy(asc(transactionTable.transactionDate), asc(transactionTable.type));

  return transactions;
};

export const getTransactions = withErrorHandling(async (portfolioId: number) => {
  const userId = await requireAuth();
  await withPortfolioOwnership(portfolioId, userId);

  const transactions = await unstable_cache(
    async () => {
      return await getTransactionsUncached(userId, portfolioId);
    },
    [`${userId}-${portfolioId}-transactions`],
    {
      tags: [`${userId}-${portfolioId}-transactions`],
      revalidate: 60 * 60, //Revalidate after 1 hour.
    }
  )();

  return transactions;
});

export const editTransaction = withErrorHandling(
  async (transactionId: number, updatedTransactionData: TransactionSchemaType) => {
    const userId = await requireAuth();
    const { transactionSchema } = await getTransactionSchemas();
    const updatedTransaction = validateTransaction(updatedTransactionData, transactionSchema);
    const { portfolioId, stockSymbol: newSymbol } = updatedTransaction;
    await withPortfolioOwnership(portfolioId, userId);

    await db.transaction(async (tx) => {
      await tx
        .select({ id: portfolioTable.id })
        .from(portfolioTable)
        .where(eq(portfolioTable.id, portfolioId))
        .for("update");

      const transactionFilter = and(
        eq(transactionTable.id, transactionId),
        eq(transactionTable.portfolioId, portfolioId),
        eq(transactionTable.userId, userId)
      );
      const [oldTransaction] = await tx
        .select({ stockSymbol: transactionTable.stockSymbol })
        .from(transactionTable)
        .where(transactionFilter);
      if (!oldTransaction) {
        throw new Error("Transaction not found");
      }

      await tx
        .update(transactionTable)
        .set({
          ...updatedTransaction,
          pricePerShare: updatedTransaction.type === "dividend" ? null : updatedTransaction.pricePerShare,
          dividendPerShare: updatedTransaction.type === "dividend" ? updatedTransaction.dividendPerShare : null,
          commissionAndTaxes: updatedTransaction.commissionAndTaxes ?? null,
          note: updatedTransaction.note ?? null,
          updatedAt: new Date(),
        })
        .where(transactionFilter);

      if (oldTransaction.stockSymbol !== newSymbol) {
        await calculateStockPerformance(portfolioId, oldTransaction.stockSymbol, tx);
      }
      await calculateStockPerformance(portfolioId, newSymbol, tx);
    });

    // Revalidate caches
    updateTag(`${userId}-${portfolioId}-transactions`);
    updateTag(`portfolio-${portfolioId}-performance`);

    // Track event
    const posthog = getPostHogServer();
    posthog.capture(TRANSACTION_CREATED, {
      portfolio_id: portfolioId,
      user_id: userId,
      is_edit: true,
    });

    return createResponse.success("Transaction updated successfully");
  }
);

export const deleteTransaction = withErrorHandling(async (transactionId: number, portfolioId: number) => {
  const userId = await requireAuth();
  await withPortfolioOwnership(portfolioId, userId);

  await db.transaction(async (tx) => {
    await tx
      .select({ id: portfolioTable.id })
      .from(portfolioTable)
      .where(eq(portfolioTable.id, portfolioId))
      .for("update");

    const [transaction] = await tx
      .delete(transactionTable)
      .where(
        and(
          eq(transactionTable.id, transactionId),
          eq(transactionTable.portfolioId, portfolioId),
          eq(transactionTable.userId, userId)
        )
      )
      .returning({ stockSymbol: transactionTable.stockSymbol });
    if (!transaction) {
      throw new Error("Transaction not found");
    }

    await calculateStockPerformance(portfolioId, transaction.stockSymbol, tx);
  });

  updateTag(`${userId}-${portfolioId}-transactions`);
  updateTag(`portfolio-${portfolioId}-performance`);
  const posthog = getPostHogServer();
  posthog.capture(TRANSACTION_DELETED, {
    portfolio_id: portfolioId,
    user_id: userId,
  });

  return createResponse.success("Transaction deleted successfully");
});
