export interface CurrencyInfo {
  code: string;
  symbol: string;
  label: string;
  locale: string;
  usdRate: number;
}

export const SUPPORTED_CURRENCIES: Record<string, CurrencyInfo> = {
  INR: { code: "INR", symbol: "₹", label: "Indian Rupee (INR)", locale: "en-IN", usdRate: 84 },
  USD: { code: "USD", symbol: "$", label: "US Dollar (USD)", locale: "en-US", usdRate: 1 },
  EUR: { code: "EUR", symbol: "€", label: "Euro (EUR)", locale: "de-DE", usdRate: 0.92 },
  GBP: { code: "GBP", symbol: "£", label: "British Pound (GBP)", locale: "en-GB", usdRate: 0.79 },
  AED: { code: "AED", symbol: "AED ", label: "UAE Dirham (AED)", locale: "en-AE", usdRate: 3.67 },
  SGD: { code: "SGD", symbol: "S$", label: "Singapore Dollar (SGD)", locale: "en-SG", usdRate: 1.35 },
  AUD: { code: "AUD", symbol: "A$", label: "Australian Dollar (AUD)", locale: "en-AU", usdRate: 1.54 },
  CAD: { code: "CAD", symbol: "C$", label: "Canadian Dollar (CAD)", locale: "en-CA", usdRate: 1.38 },
  JPY: { code: "JPY", symbol: "¥", label: "Japanese Yen (JPY)", locale: "ja-JP", usdRate: 152 },
};

export function convertFromUsd(amountUsd: number, currencyCode: string): number {
  const info = SUPPORTED_CURRENCIES[currencyCode] ?? SUPPORTED_CURRENCIES.USD!;
  const converted = amountUsd * info.usdRate;
  return currencyCode === "JPY" ? Math.round(converted) : Math.round(converted * 100) / 100;
}

export function formatCurrency(amount: number | string | null | undefined, currencyCode = "INR"): string {
  if (amount == null || amount === "") return "—";
  const num = Number(amount);
  if (!Number.isFinite(num)) return "—";
  const code = SUPPORTED_CURRENCIES[currencyCode] ? currencyCode : "INR";
  const info = SUPPORTED_CURRENCIES[code]!;
  try {
    return new Intl.NumberFormat(info.locale, {
      style: "currency",
      currency: code,
      maximumFractionDigits: code === "JPY" ? 0 : 2,
    }).format(num);
  } catch {
    return `${info.symbol}${num.toLocaleString("en-US")}`;
  }
}
