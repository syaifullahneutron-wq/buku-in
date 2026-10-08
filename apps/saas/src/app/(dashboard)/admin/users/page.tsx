import type { Metadata } from "next";
import { UsersContent } from "./_components/UsersContent/UsersContent";
import { pageLogging } from "@repo/monitoring";
import { getTranslations } from "next-intl/server";

export async function generateMetadata(): Promise<Metadata> {
	const t = await getTranslations("meta");
	return {
		title: t("adminUsers"),
		description: t("adminUsers"),
	};
}

export default async function page() {
	pageLogging({
		component: "AdminUsersPage",
	});
	return <UsersContent />;
}
