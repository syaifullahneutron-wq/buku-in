import {
	BetterAuth,
	Mayar,
	Nextjs,
	Prisma,
	Shadcnui,
	TailwindCSS,
} from "@/components/logos";
import { cn } from "@repo/ui/cn";
import { getTranslations } from "next-intl/server";

const logos = [
	{ name: "Next.js", node: <Nextjs /> },
	{ name: "Better Auth", node: <BetterAuth /> },
	{ name: "Prisma", node: <Prisma /> },
	{ name: "Mayar", node: <Mayar /> },
	{ name: "Tailwind CSS", node: <TailwindCSS /> },
	{ name: "shadcn/ui", node: <Shadcnui /> },
];

type CarouselAutoScrollProps = {
	className?: string;
};

export async function CarouselAutoScroll({
	className,
}: CarouselAutoScrollProps) {
	const t = await getTranslations("carousel");
	const track = [...logos, ...logos];

	return (
		<section
			id="carousel"
			aria-label={t("label")}
			className={cn("overflow-hidden py-12 sm:py-16", className)}
		>
			<p className="mb-8 px-6 text-center text-sm text-muted-foreground">
				{t("title")}
			</p>
			<div className="relative">
				<div
					aria-hidden
					className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-linear-to-r from-background to-transparent sm:w-24"
				/>
				<div
					aria-hidden
					className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-linear-to-l from-background to-transparent sm:w-24"
				/>
				<div className="flex w-max animate-marquee gap-12 pr-12 hover:paused motion-reduce:animate-none sm:gap-16 sm:pr-16">
					{track.map((logo, index) => (
						<div
							key={`${logo.name}-${index}`}
							className="flex shrink-0 items-center justify-center opacity-70 grayscale transition-opacity hover:opacity-100 hover:grayscale-0"
						>
							<div className="flex size-10 items-center justify-center *:size-8">
								{logo.node}
							</div>
							<span className="sr-only">{logo.name}</span>
						</div>
					))}
				</div>
			</div>
		</section>
	);
}
