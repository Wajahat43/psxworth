"use client";

import { Form, FormField } from "@/components/ui/form";
import { useAssets } from "@/lib/assetClasses/AssetsProvider";
import {
  BuyTransactionSchemaType,
  SellTransactionSchemaType,
  DividendTransactionSchemaType,
  Transaction,
  createTransactionSchemas,
  DividendTransaction,
  BuyTransaction,
  SellTransaction,
} from "@/types";
import { toLocalDate } from "@/types/localDate";
import { useTransactions } from "@/utils/hooks/useTransactionData";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMemo } from "react";
import { useForm } from "react-hook-form";
import { StockSelect } from "../components/StockSelect";
import {
  DateInput,
  NoteInput,
  CommissionInput,
  SharesCountInput,
  PricePerShareInput,
  DividendPerShareInput,
  TransactionTypeSelector,
} from "../components/TransactionFormFields";
import { TransactionSubmitButton } from "../components/TransactionSubmitButton";
import { TransactionSummary } from "../components/TransactionSummary";

interface TransactionFormProps {
  onSuccess?: () => void;
  portfolioId: number;
  editTransaction?: Transaction;
  editTransactionId?: number;
}

export default function TransactionForm(props: TransactionFormProps) {
  "use no memo";

  const { onSuccess, portfolioId, editTransaction, editTransactionId } = props;

  const { createTransaction, updateTransaction } = useTransactions(portfolioId);

  // Get the appropriate schema and type based on transaction type
  const editTransactionType = editTransaction?.type || "buy";
  const priceOrDividend =
    editTransactionType === "dividend"
      ? { dividendPerShare: (editTransaction as DividendTransaction)?.dividendPerShare }
      : { pricePerShare: (editTransaction as BuyTransaction | SellTransaction)?.pricePerShare };

  const baseDefaults = {
    note: editTransaction?.note ?? "",
    portfolioId,
    stockSymbol: editTransaction?.stockSymbol ?? "",
    numberOfShares: editTransaction?.numberOfShares,
    transactionDate: editTransaction?.transactionDate
      ? toLocalDate(editTransaction.transactionDate)
      : toLocalDate(new Date()),
    commissionAndTaxes: editTransaction?.commissionAndTaxes,
    isCommissionPercentage: editTransaction?.isCommissionPercentage ?? false,
    type: editTransactionType,
    ...priceOrDividend,
  };
  const assets = useAssets();
  const { transactionSchema } = useMemo(() => createTransactionSchemas(assets), [assets]);
  const form = useForm<BuyTransactionSchemaType | SellTransactionSchemaType | DividendTransactionSchemaType>({
    resolver: zodResolver(transactionSchema),
    defaultValues: baseDefaults,
    mode: "onSubmit",
  });

  const transactionType = form.watch("type");
  const stockSymbol = form.watch("stockSymbol");
  const { assetClass } = assets.get(stockSymbol ?? "");
  const isDividend = transactionType === "dividend";

  const onSubmit = async (
    data: BuyTransactionSchemaType | SellTransactionSchemaType | DividendTransactionSchemaType
  ) => {
    if (editTransactionId) {
      updateTransaction.mutate(
        { transactionId: editTransactionId, transactionData: data },
        {
          onSuccess: () => {
            onSuccess?.();
          },
        }
      );
    } else {
      createTransaction.mutate(data, {
        onSuccess: (result) => {
          if (result.success) onSuccess?.();
        },
      });
    }
  };

  return (
    <Form {...form}>
      <form className="space-y-3 max-w-3xl mx-auto" onSubmit={form.handleSubmit(onSubmit)}>
        {/* Transaction Type Selector */}
        <TransactionTypeSelector
          setValue={form.setValue}
          watch={form.watch}
          isEditing={false}
          allowDividend={assetClass.supportsDividends}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <FormField
            control={form.control}
            name="transactionDate"
            render={({ field }) => <DateInput field={field} />}
          />
          <FormField
            control={form.control}
            name="stockSymbol"
            render={({ field }) => <StockSelect field={field} dividendPayingOnly={isDividend} />}
          />
        </div>

        {assetClass.formHint && <p className="text-xs text-muted-foreground">{assetClass.formHint}</p>}

        <FormField
          control={form.control}
          name="numberOfShares"
          render={({ field }) => (
            <SharesCountInput
              field={field}
              label={assetClass.copy.quantityInput}
              fractional={assetClass.quantity.fractional}
            />
          )}
        />

        {/* Conditionally render pricePerShare for buy/sell or dividendPerShare for dividend */}
        {isDividend ? (
          <FormField
            control={form.control}
            name="dividendPerShare"
            render={({ field }) => <DividendPerShareInput field={field} />}
          />
        ) : (
          <FormField
            control={form.control}
            name="pricePerShare"
            render={({ field }) => <PricePerShareInput field={field} label={assetClass.copy.priceInput} />}
          />
        )}

        <FormField
          control={form.control}
          name="commissionAndTaxes"
          render={({ field }) => (
            <FormField
              control={form.control}
              name="isCommissionPercentage"
              render={({ field: toggleField }) => (
                <CommissionInput
                  field={field}
                  /* eslint-disable-next-line react-hooks/incompatible-library -- React Hook Form's watch() cannot be memoized safely; React Compiler skips this component */
                  isPercentage={form.watch("isCommissionPercentage")}
                  toggleField={toggleField}
                />
              )}
            />
          )}
        />

        <FormField control={form.control} name="note" render={({ field }) => <NoteInput field={field} />} />

        <TransactionSummary
          transactionType={transactionType}
          stockSymbol={stockSymbol}
          numberOfShares={form.watch("numberOfShares")}
          pricePerShare={!isDividend ? form.watch("pricePerShare") : undefined}
          dividendPerShare={isDividend ? form.watch("dividendPerShare") : undefined}
          commissionAndTaxes={form.watch("commissionAndTaxes")}
          isCommissionPercentage={form.watch("isCommissionPercentage")}
        />

        <TransactionSubmitButton
          transactionType={transactionType}
          isPending={createTransaction.isPending || updateTransaction.isPending}
          isEditFlow={!!editTransaction}
          assetClass={assetClass}
        />
      </form>
    </Form>
  );
}
