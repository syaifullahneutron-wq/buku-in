import { defineI18n } from "fumadocs-core/i18n";
import { defaultLocale, locales } from "@repo/i18n";

export const i18n = defineI18n({
	defaultLanguage: defaultLocale,
	languages: [...locales],
	fallbackLanguage: "en",
	hideLocale: "never",
	parser: "dot",
});
