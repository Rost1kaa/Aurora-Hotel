export const LOCALE_COOKIE_NAME = "locale";
export const SUPPORTED_LOCALES = ["ka", "en"] as const;
export const DEFAULT_LOCALE = "ka";

export type Locale = (typeof SUPPORTED_LOCALES)[number];

export function isLocale(value: string | null | undefined): value is Locale {
  return value === "ka" || value === "en";
}
