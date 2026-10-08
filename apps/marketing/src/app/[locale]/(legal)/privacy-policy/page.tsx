import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { LegalDocument } from "../_components/LegalDocument/LegalDocument";

type PageProps = {
	params: Promise<{ locale: string }>;
};

export async function generateMetadata(): Promise<Metadata> {
	const t = await getTranslations("meta");
	return {
		title: t("privacyTitle"),
		description: t("privacyDescription"),
	};
}

export default async function page({ params }: PageProps) {
	const { locale } = await params;
	setRequestLocale(locale);
	return <LegalDocument namespace="privacy" />;
}
