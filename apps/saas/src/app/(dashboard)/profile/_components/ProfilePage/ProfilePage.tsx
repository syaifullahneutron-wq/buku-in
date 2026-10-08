"use client";
import { ChangeName } from "../ChangeName/ChangeName";
import { DeleteMyAccount } from "../DeleteMyAccount/DeleteMyAccount";
import { useTranslations } from "next-intl";

export function ProfilePage() {
	const t = useTranslations("profile");

	return (
		<section className="flex flex-col gap-4">
			<h1 className="p-4 text-2xl font-semibold tracking-tight md:text-3xl">
				{t("title")}
			</h1>
			<ChangeName />
			<DeleteMyAccount />
		</section>
	);
}
