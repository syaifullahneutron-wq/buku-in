import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { pageLogging } from "@repo/monitoring";

import { StoragePage } from "./_components/StoragePage/StoragePage";

export async function generateMetadata(): Promise<Metadata> {
	const t = await getTranslations("storage");
	return { title: t("title"), description: t("description") };
}

export default async function page() {
	pageLogging({
		component: "StoragePage",
	});
	return <StoragePage />;
}
