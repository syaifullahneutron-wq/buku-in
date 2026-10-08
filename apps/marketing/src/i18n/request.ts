import { getMarketingMessages, isLocale } from "@repo/i18n";
import { marketingRouting } from "@repo/i18n/routing";
import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";

export default getRequestConfig(async ({ requestLocale }) => {
	const requested = await requestLocale;
	const locale = hasLocale(marketingRouting.locales, requested)
		? requested
		: marketingRouting.defaultLocale;

	return {
		locale,
		messages: await getMarketingMessages(isLocale(locale) ? locale : "en"),
	};
});
