import { Check, Clock, Globe, Users, type LucideIcon } from "lucide-react";
import { getTranslations } from "next-intl/server";

const icons: LucideIcon[] = [Check, Clock, Users, Globe];

export async function FeaturesSectionSmall() {
	const t = await getTranslations("featuresSmall");
	const items = [0, 1, 2, 3].map((index) => ({
		icon: icons[index] ?? Check,
		title: t(`items.${index}.title`),
		description: t(`items.${index}.description`),
	}));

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

			<div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
				{items.map((item) => {
					const Icon = item.icon;
					return (
						<div
							key={item.title}
							className="flex gap-4 rounded-2xl border border-border/60 bg-background p-5"
						>
							<div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10">
								<Icon className="size-5 text-primary" />
							</div>
							<div>
								<h3 className="text-sm font-semibold">{item.title}</h3>
								<p className="mt-1 text-sm leading-relaxed text-muted-foreground">
									{item.description}
								</p>
							</div>
						</div>
					);
				})}
			</div>
		</>
	);
}
