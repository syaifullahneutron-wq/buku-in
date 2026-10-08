import { clientEnv } from "@repo/env/client";
import { uiTranslations } from "fumadocs-ui/i18n";
import type { BaseLayoutProps } from "fumadocs-ui/layouts/shared";
import { i18n } from "./i18n";

export const translations = i18n
	.translations()
	.extend(uiTranslations())
	.add({
		en: {
			displayName: "English",
		},
		id: {
			displayName: "Bahasa Indonesia",
			"Search(search trigger)": "Cari",
			"Search(search dialog)": "Cari dokumentasi",
			"No results found(search dialog)": "Tidak ada hasil",
			"On this page(table of contents)": "Di halaman ini",
			"Next Page(pagination)": "Berikutnya",
			"Previous Page(pagination)": "Sebelumnya",
			"Choose a language(language switcher)": "Pilih bahasa",
			"Edit on GitHub(edit page)": "Edit di GitHub",
			"Last updated on(page footer)": "Terakhir diperbarui",
			"Show Sidebar(sidebar)": "Tampilkan sidebar",
			"Hide Sidebar(sidebar)": "Sembunyikan sidebar",
		},
	});

export function baseOptions(locale: string): BaseLayoutProps {
	const marketingUrl = clientEnv.NEXT_PUBLIC_MARKETING_URL.replace(/\/$/, "");

	return {
		nav: {
			title: "TurboJet",
		},
		links: [
			{
				text: locale === "id" ? "Beranda" : "Home",
				url: `${marketingUrl}/${locale}`,
				external: true,
			},
			{
				text: locale === "id" ? "Dasbor" : "Dashboard",
				url: clientEnv.NEXT_PUBLIC_SAAS_URL.replace(/\/$/, ""),
				external: true,
			},
		],
	};
}
