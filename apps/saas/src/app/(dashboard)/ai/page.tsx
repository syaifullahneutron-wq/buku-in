import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { pageLogging } from "@repo/monitoring";

import { AiChatPage } from "./_components/AiChatPage/AiChatPage";

export async function generateMetadata(): Promise<Metadata> {
	const t = await getTranslations("ai");
	return { title: t("title"), description: t("description") };
}

export default async function page() {
	pageLogging({
		component: "AiChatPage",
	});
	return <AiChatPage />;
}
