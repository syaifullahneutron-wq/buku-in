import type { Metadata } from "next";

import { DashboardPage } from "./_components/DashboardPage/DashboardPage";
import { pageLogging } from "@repo/monitoring";
import { getTranslations } from "next-intl/server";

export async function generateMetadata(): Promise<Metadata> {
	const t = await getTranslations("dashboard");
	return { title: t("title"), description: t("title") };
}

export default async function page() {
	pageLogging({
		component: "DashboardPage",
	});
	return <DashboardPage />;
}
