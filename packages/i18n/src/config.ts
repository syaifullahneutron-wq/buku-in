export const locales = ["en", "id"] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "en";

export const localeCookieName = "NEXT_LOCALE";

export const localeQueryParam = "locale";

export function isLocale(value: unknown): value is Locale {
	return typeof value === "string" && locales.includes(value as Locale);
}

export function resolveLocale(value: unknown): Locale {
	return isLocale(value) ? value : defaultLocale;
}

export function localeFromAcceptLanguage(header: string | null): Locale {
	if (!header) return defaultLocale;
	const preferred = header.toLowerCase().split(",")[0]?.trim() ?? "";
	if (preferred.startsWith("id")) return "id";
	return defaultLocale;
}
