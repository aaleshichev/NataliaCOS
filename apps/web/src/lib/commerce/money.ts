import type { CommerceMoney } from "./types.ts";

const localeMap = {
  he: "he-IL",
  ru: "ru-IL",
} as const;

export function formatCommerceMoney(money: CommerceMoney, locale: keyof typeof localeMap): string {
  return new Intl.NumberFormat(localeMap[locale], {
    currency: money.currencyCode.toUpperCase(),
    currencyDisplay: "narrowSymbol",
    maximumFractionDigits: 2,
    minimumFractionDigits: Number.isInteger(money.amount) ? 0 : 2,
    style: "currency",
  }).format(money.amount);
}

export function sumCommerceMoney(values: readonly CommerceMoney[]): CommerceMoney {
  return {
    amount: Math.round(values.reduce((sum, value) => sum + value.amount, 0) * 100) / 100,
    currencyCode: "ils",
  };
}
