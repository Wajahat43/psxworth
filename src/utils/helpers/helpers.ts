export const isValidPrice = (price: number | null | undefined): price is number =>
  typeof price === "number" && Number.isFinite(price) && price > 0;

/**
 * Formats a time in seconds to a human readable format
 * @param s The time in seconds
 * @returns The time in a human readable format
 */
export const formatTime = (s: number) =>
  s < 60 ? `${s}s` : s < 3600 ? `${Math.ceil(s / 60)}m` : `${Math.ceil(s / 3600)}h`;
