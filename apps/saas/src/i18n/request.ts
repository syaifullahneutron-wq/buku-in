import {
	getSaasMessages,
	localeCookieName,
	localeFromAcceptLanguage,
	resolveLocale,
} from "@repo/i18n";
import { cookies, headers } from "next/headers";
import { getRequestConfig } from "next-intl/server";

export default getRequestConfig(async () => {
	const cookieStore = await cookies();
	const headerStore = await headers();
	const locale = cookieStore.get(localeCookieName)?.value
		? resolveLocale(cookieStore.get(localeCookieName)?.value)
		: localeFromAcceptLanguage(headerStore.get("accept-language"));

	return {
		locale,
		messages: await getSaasMessages(locale),
	};
});
