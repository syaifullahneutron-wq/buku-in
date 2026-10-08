import type { Locale } from "./config";
import { defaultLocale, isLocale } from "./config";

export {
	defaultLocale,
	isLocale,
	localeCookieName,
	localeFromAcceptLanguage,
	localeQueryParam,
	locales,
	resolveLocale,
	type Locale,
} from "./config";

export async function getMarketingMessages(locale: string) {
	const resolved: Locale = isLocale(locale) ? locale : defaultLocale;
	return resolved === "id"
		? (await import("./marketing/id.json")).default
		: (await import("./marketing/en.json")).default;
}

export async function getSaasMessages(locale: string) {
	const resolved: Locale = isLocale(locale) ? locale : defaultLocale;
	return resolved === "id"
		? (await import("./saas/id.json")).default
		: (await import("./saas/en.json")).default;
}

export async function getMailMessages(locale: string) {
	const resolved: Locale = isLocale(locale) ? locale : defaultLocale;
	return resolved === "id"
		? (await import("./mail/id.json")).default
		: (await import("./mail/en.json")).default;
}
