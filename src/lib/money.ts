import { CURRENCY_LABELS, type CurrencyCode } from "@/types";

export function formatMoney(
  amount: number,
  currency: CurrencyCode,
  options?: { compact?: boolean }
): string {
  const isCompact = options?.compact && Math.abs(amount) >= 10000;
  try {
    const formatter = new Intl.NumberFormat("ru-RU", {
      style: "currency",
      currency,
      maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
      notation: isCompact ? "compact" : "standard",
    });
    return formatter.format(amount);
  } catch {
    const symbol = CURRENCY_LABELS[currency]?.symbol ?? currency;
    return `${amount.toLocaleString("ru-RU")} ${symbol}`;
  }
}

export function currencySymbol(currency: CurrencyCode): string {
  return CURRENCY_LABELS[currency]?.symbol ?? currency;
}
