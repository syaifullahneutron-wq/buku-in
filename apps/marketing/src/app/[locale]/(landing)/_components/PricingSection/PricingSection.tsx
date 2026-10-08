import React from "react";
import { getTranslations } from "next-intl/server";
import { PricingPlansClient } from "../PricingPlansClient/PricingPlansClient";

export async function PricingSection() {
	const t = await getTranslations("pricing");
	return (
		<>
			<div className="text-center">
				<h2 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl md:text-5xl">
					{t("title")}
					<span className="block text-primary">{t("titleHighlight")}</span>
				</h2>
				<p className="mx-auto mt-4 max-w-2xl text-lg text-muted-foreground text-balance md:text-xl">
					{t("description")}
				</p>
			</div>

			<PricingPlansClient />
		</>
	);
}
