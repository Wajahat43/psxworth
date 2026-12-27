import { StockDetailedPerformance } from "@/interfaces";
import { useAssets } from "@/lib/assetClasses/AssetsProvider";
import {
  calculateSectorAllocation,
  calculateStockAllocation,
  mergeEtfHoldingsIntoStocks,
} from "../utils/allocationCalculation";
import { AllocationFilters, AllocationItem } from "../utils/types";
import { useEtfDetails } from "./useEtfDetails";

interface UseAllocationDataProps {
  stocks: StockDetailedPerformance[];
  filters: AllocationFilters;
}

export const useAllocationData = ({ stocks, filters }: UseAllocationDataProps) => {
  const assets = useAssets();
  const etfSymbols = stocks.map((stock) => stock.stockSymbol).filter((symbol) => assets.get(symbol).isETF);

  const shouldFetchEtfs = filters.etfExpanded;
  const { data: etfDetails, isPending, error } = useEtfDetails(etfSymbols, shouldFetchEtfs);

  const mergedStocks =
    filters.etfExpanded && etfDetails ? mergeEtfHoldingsIntoStocks(stocks, etfDetails, etfSymbols) : stocks;

  let allocationResult: { data: AllocationItem[]; totalAmount: number } = { data: [], totalAmount: 0 };
  if (filters.viewMode === "stocks" && filters.etfExpanded) {
    allocationResult = calculateStockAllocation(mergedStocks, assets, filters);
  } else if (filters.viewMode === "sectors" && filters.etfExpanded) {
    allocationResult = calculateSectorAllocation(mergedStocks, assets, filters);
  } else if (filters.viewMode === "stocks") {
    allocationResult = calculateStockAllocation(stocks, assets, filters);
  } else {
    allocationResult = calculateSectorAllocation(stocks, assets, filters);
  }

  return {
    ...allocationResult,
    isPending,
    error,
  };
};
