"use client";

import { useTranslations } from "next-intl";
import { SignOutButton } from "../SignOutButton/SignOutButton";

export function BannedPage() {
	const t = useTranslations("banned");

	return (
		<div className="flex flex-col gap-8 mx-0 my-0 items-center justify-center h-screen">
			<h1 className="text-2xl font-semibold tracking-tight md:text-3xl">
				{t("title")}
			</h1>
			<div className="space-y-4">
				<p className="leading-5">{t("body")}</p>
			</div>
			<SignOutButton />
		</div>
	);
}
