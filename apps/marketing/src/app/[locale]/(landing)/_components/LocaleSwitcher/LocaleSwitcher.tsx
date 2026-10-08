"use client";

import { useLocale, useTranslations } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import { Button } from "@repo/ui/button";
import { type Locale } from "@repo/i18n";

export function LocaleSwitcher() {
	const locale = useLocale() as Locale;
	const router = useRouter();
	const pathname = usePathname();
	const t = useTranslations("nav");

	const nextLocale: Locale = locale === "en" ? "id" : "en";

	return (
		<Button
			type="button"
			variant="ghost"
			size="sm"
			className="text-[13px] uppercase"
			onClick={() => router.replace(pathname, { locale: nextLocale })}
			aria-label={t("localeEn") + " / " + t("localeId")}
		>
			{locale === "en" ? t("localeId") : t("localeEn")}
		</Button>
	);
}
