import type { Metadata } from "next";

import { BannedPage } from "./_components/BannedPage/BannedPage";
import { getTranslations } from "next-intl/server";

export async function generateMetadata(): Promise<Metadata> {
	const t = await getTranslations("banned");
	return { title: t("title"), description: t("title") };
}

export default function page() {
	return <BannedPage />;
}
