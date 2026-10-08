import { Badge } from "@repo/ui/badge";
import { Shield, CreditCard, Database, type LucideIcon } from "lucide-react";
import { cn } from "@repo/ui/cn";
import { getTranslations } from "next-intl/server";

const icons: LucideIcon[] = [Shield, CreditCard, Database];

export async function FeaturesSection() {
	const t = await getTranslations("features");
	const features = [0, 1, 2].map((index) => ({
		icon: icons[index] ?? Shield,
		title: t(`items.${index}.title`),
		description: t(`items.${index}.description`),
		badge: t(`items.${index}.badge`),
		large: index === 0,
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

			<div className="mt-12 grid gap-4 lg:grid-cols-3 lg:grid-rows-2">
				{features.map((feature) => (
					<FeatureTile key={feature.title} {...feature} />
				))}
			</div>
		</>
	);
}

type FeatureTileProps = {
	icon: LucideIcon;
	title: string;
	description: string;
	badge: string;
	large?: boolean;
};

function FeatureTile({
	icon: Icon,
	title,
	description,
	badge,
	large,
}: FeatureTileProps) {
	return (
		<div
			className={cn(
				"flex flex-col justify-between gap-6 rounded-3xl border p-8 transition-shadow md:p-10",
				large
					? "border-transparent bg-foreground text-background shadow-xl lg:col-span-2 lg:row-span-2"
					: "border-border/60 bg-background hover:shadow-sm",
			)}
		>
			<div className="flex items-start justify-between gap-4">
				<div
					className={cn(
						"w-fit rounded-2xl p-3",
						large ? "bg-background/10" : "bg-primary/10",
					)}
				>
					<Icon
						className={cn(
							"size-6",
							large ? "text-background" : "text-primary",
						)}
					/>
				</div>
				<Badge
					variant={large ? "outline" : "secondary"}
					className={cn(
						"text-xs",
						large && "border-background/20 text-background/70",
					)}
				>
					{badge}
				</Badge>
			</div>

			<div>
				<h3
					className={cn(
						"font-semibold",
						large ? "text-2xl" : "text-xl",
					)}
				>
					{title}
				</h3>
				<p
					className={cn(
						"mt-3 leading-relaxed",
						large ? "text-background/60" : "text-muted-foreground",
					)}
				>
					{description}
				</p>
			</div>
		</div>
	);
}
