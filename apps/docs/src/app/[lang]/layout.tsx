import { isLocale } from "@repo/i18n";
import { i18nProvider } from "fumadocs-ui/i18n";
import { RootProvider } from "fumadocs-ui/provider/next";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { translations } from "../../lib/layout.shared";
import { i18n } from "../../lib/i18n";
import "../globals.css";

type LocaleLayoutProps = {
	children: ReactNode;
	params: Promise<{ lang: string }>;
};

export function generateStaticParams() {
	return i18n.languages.map((lang) => ({ lang }));
}

export const metadata: Metadata = {
	title: {
		template: "%s | TurboJet Docs",
		default: "TurboJet Docs",
	},
};

export default async function LocaleLayout({
	children,
	params,
}: LocaleLayoutProps) {
	const { lang } = await params;

	if (!isLocale(lang)) {
		notFound();
	}

	return (
		<html lang={lang} suppressHydrationWarning>
			<body className="flex min-h-screen flex-col">
				<RootProvider i18n={i18nProvider(translations, lang)}>
					{children}
				</RootProvider>
			</body>
		</html>
	);
}
