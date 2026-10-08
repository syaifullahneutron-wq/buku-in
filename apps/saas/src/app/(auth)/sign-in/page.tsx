import type { Metadata } from "next";
import { getEnabledSocialProviders } from "@repo/auth/providers";
import { getTranslations } from "next-intl/server";

import { SignInPage } from "./_components/SignInPage/SignInPage";

export async function generateMetadata(): Promise<Metadata> {
	const t = await getTranslations("auth");
	return { title: t("signIn"), description: t("signIn") };
}

export default function page() {
	const providers = getEnabledSocialProviders();
	return <SignInPage providers={providers} />;
}
