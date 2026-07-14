import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["he", "ru"],
  defaultLocale: "he",
  localeDetection: false,
  localePrefix: "always",
});

export type Locale = (typeof routing.locales)[number];
