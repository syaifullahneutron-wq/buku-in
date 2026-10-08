import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { LandingLayout } from "./_components/LandingLayout/LandingLayout";

type LayoutProps = {
	children: React.ReactNode;
	params: Promise<{ locale: string }>;
};

export async function generateMetadata(): Promise<Metadata> {
	const t = await getTranslations("meta");
	return {
		title: {
			template: t("titleTemplate"),
			default: t("defaultTitle"),
		},
	};
}

export default async function Layout({ children, params }: LayoutProps) {
	const { locale } = await params;
	setRequestLocale(locale);
	return <LandingLayout>{children}</LandingLayout>;
}
