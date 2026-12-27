import { coerceToLocalDateDate } from "@/types/localDate";

export function sortTransactionsByDateAndType(transactions: any[]): any[] {
  return [...transactions].sort((a, b) => {
    const dateA = coerceToLocalDateDate(a.transactionDate);
    const dateB = coerceToLocalDateDate(b.transactionDate);

    // First sort by date
    if (dateA.getTime() !== dateB.getTime()) {
      return dateA.getTime() - dateB.getTime();
    }

    // On same date, sort by transaction type priority:
    // buy (1) -> dividend (2) -> sell (3)
    const getTypePriority = (type: string): number => {
      switch (type) {
        case "buy":
          return 1;
        case "dividend":
          return 2;
        case "sell":
          return 3;
        default:
          return 4; // Any other transaction types come last
      }
    };

    const priorityA = getTypePriority(a.type);
    const priorityB = getTypePriority(b.type);

    return priorityA - priorityB;
  });
}
