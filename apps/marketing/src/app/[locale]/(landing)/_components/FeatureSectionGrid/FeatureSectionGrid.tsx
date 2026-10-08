import { Gauge, Lock, Puzzle, type LucideIcon } from "lucide-react";
import { getTranslations } from "next-intl/server";

const icons: LucideIcon[] = [Puzzle, Gauge, Lock];

export async function FeatureSectionGrid() {
	const t = await getTranslations("featureGrid");
	const items = [0, 1, 2].map((index) => ({
		icon: icons[index] ?? Puzzle,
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

			<div className="mt-12 grid gap-6 md:grid-cols-3">
				{items.map((item) => {
					const Icon = item.icon;
					return (
						<div
							key={item.title}
							className="flex h-full flex-col rounded-3xl border border-border/60 bg-background p-8 transition-shadow hover:shadow-sm"
						>
							<div className="w-fit rounded-2xl bg-primary/10 p-3">
								<Icon className="size-6 text-primary" />
							</div>
							<h3 className="mt-6 text-xl font-semibold">{item.title}</h3>
							<p className="mt-3 leading-relaxed text-muted-foreground">
								{item.description}
							</p>
						</div>
					);
				})}
			</div>
		</>
	);
}
