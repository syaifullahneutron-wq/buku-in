import { StarIcon } from "lucide-react";
import { getTranslations } from "next-intl/server";

export async function SocialProofSection() {
	const t = await getTranslations("socialProof");
	const testimonials = [0, 1, 2].map((index) => ({
		name: t(`items.${index}.name`),
		role: t(`items.${index}.role`),
		content: t(`items.${index}.content`),
		rating: 5,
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
				{testimonials.map((testimonial, index) => (
					<div
						key={`${testimonial.name}-${index}`}
						className="flex h-full flex-col rounded-3xl border border-border/60 bg-background p-8"
					>
						<div className="mb-4 flex items-center gap-1">
							{Array.from({ length: testimonial.rating }).map((_, i) => (
								<StarIcon
									key={i}
									className="size-4 text-chart-4"
									fill="currentColor"
								/>
							))}
						</div>
						<p className="flex-1 leading-relaxed text-muted-foreground">
							&quot;{testimonial.content}&quot;
						</p>
						<div className="mt-6">
							<p className="font-semibold text-foreground">
								{testimonial.name}
							</p>
							<p className="text-sm text-muted-foreground">
								{testimonial.role}
							</p>
						</div>
					</div>
				))}
			</div>
		</>
	);
}
