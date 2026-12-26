"use client";

import GradientButton from "@/components/ui/gradient-button";
import SpinningLoader from "@/components/ui/spinning-loader";
import type { AssetClass } from "@/lib/assetClasses";

type TransactionType = "buy" | "sell" | "dividend";

interface TransactionSubmitButtonProps {
  transactionType: TransactionType;
  isPending: boolean;
  isEditFlow: boolean;
  assetClass: AssetClass;
}

export function TransactionSubmitButton({
  transactionType,
  isPending,
  isEditFlow,
  assetClass,
}: TransactionSubmitButtonProps) {
  const getButtonConfig = () => {
    if (isEditFlow) {
      return {
        text: "Save Changes",
      };
    }

    switch (transactionType) {
      case "buy":
        return {
          text: assetClass.copy.buy,
        };
      case "sell":
        return {
          text: assetClass.copy.sell,
        };
      case "dividend":
        return {
          text: "Add Dividend",
        };
    }
  };

  const buttonConfig = getButtonConfig();
  const isLoading = isPending;

  return (
    <GradientButton fullWidth type="submit" variant="cyanBlue" disabled={isLoading} aria-disabled={isLoading}>
      {isLoading ? <SpinningLoader size="xxs" color="blue" /> : buttonConfig.text}
    </GradientButton>
  );
}
