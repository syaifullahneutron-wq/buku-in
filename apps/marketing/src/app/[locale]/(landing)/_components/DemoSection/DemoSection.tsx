import { getTranslations } from "next-intl/server";
import { DashboardPreview } from "../DashboardPreview/DashboardPreview";

export async function DemoSection() {
	const t = await getTranslations("demo");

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
			<div className="mt-12">
				<DashboardPreview />
			</div>
		</>
	);
}
