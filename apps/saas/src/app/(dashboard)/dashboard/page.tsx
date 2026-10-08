import type { Metadata } from "next";

import { DashboardPage } from "./_components/DashboardPage/DashboardPage";
import { pageLogging } from "@repo/monitoring";
import { getTranslations } from "next-intl/server";

export async function generateMetadata(): Promise<Metadata> {
	const t = await getTranslations("dashboard");
	return { title: t("title"), description: t("title") };
}

type PageProps = {
	searchParams: Promise<{
		billing?: string;
	}>;
};

export default async function page({ searchParams }: PageProps) {
	const params = await searchParams;
	pageLogging({
		component: "DashboardPage",
	});
	return <DashboardPage searchParams={params} />;
}
