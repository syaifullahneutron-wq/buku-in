import type { Metadata } from "next";

import { BillingPage } from "./_components/BillingPage/BillingPage";
import { handle, serverApi } from "@/lib/api.server";
import type { SubscriptionDetailsResult } from "@repo/validations/subscription";
import { pageLogging } from "@repo/monitoring";
import { getTranslations } from "next-intl/server";

export async function generateMetadata(): Promise<Metadata> {
	const t = await getTranslations("billing");
	return { title: t("title"), description: t("title") };
}

export default async function page() {
	pageLogging({
		component: "BillingPage",
	});
	const api = await serverApi();
	const subscriptionDetails =
		await handle<SubscriptionDetailsResult>(api.billing.subscription.$get());
	return <BillingPage subscriptionDetails={subscriptionDetails} />;
}
