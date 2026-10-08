"use client";

import { localeCookieName, type Locale } from "@repo/i18n";
import { Button } from "@repo/ui/button";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "next/navigation";

export function LocaleSwitcher() {
	const locale = useLocale() as Locale;
	const router = useRouter();
	const t = useTranslations("locale");
	const nextLocale: Locale = locale === "en" ? "id" : "en";

	return (
		<Button
			type="button"
			variant="ghost"
			size="sm"
			className="uppercase"
			aria-label={t("switcher")}
			onClick={() => {
				document.cookie = `${localeCookieName}=${nextLocale}; path=/; max-age=31536000; samesite=lax`;
				router.refresh();
			}}
		>
			{t(nextLocale)}
		</Button>
	);
}
