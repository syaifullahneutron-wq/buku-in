import { NextIntlClientProvider, hasLocale } from "next-intl";
import { getMessages, getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { marketingRouting } from "@repo/i18n/routing";
import { Providers } from "@/app/providers";
import type { Metadata } from "next";
import "@/app/globals.css";

type LocaleLayoutProps = {
	children: React.ReactNode;
	params: Promise<{ locale: string }>;
};

export function generateStaticParams() {
	return marketingRouting.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
	params,
}: LocaleLayoutProps): Promise<Metadata> {
	const { locale } = await params;
	setRequestLocale(locale);
	const t = await getTranslations("meta");

	return {
		title: {
			template: t("titleTemplate"),
			default: t("defaultTitle"),
		},
	};
}

export default async function LocaleLayout({
	children,
	params,
}: LocaleLayoutProps) {
	const { locale } = await params;

	if (!hasLocale(marketingRouting.locales, locale)) {
		notFound();
	}

	setRequestLocale(locale);
	const messages = await getMessages();

	return (
		<html suppressHydrationWarning lang={locale}>
			<body className="font-sf-mono">
				<NextIntlClientProvider messages={messages}>
					<Providers>{children}</Providers>
				</NextIntlClientProvider>
			</body>
		</html>
	);
}
