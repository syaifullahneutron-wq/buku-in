import { Badge } from "@repo/ui/badge";
import { AvatarCircles } from "@repo/ui/avatar-circles";
import { getTranslations } from "next-intl/server";
import { HeroActions } from "../HeroActions/HeroActions";
import { HeroMotion } from "../HeroMotion/HeroMotion";

const avatars = [
	{
		imageUrl: "https://avatars.githubusercontent.com/u/16860528",
		profileUrl: "https://github.com/dillionverma",
	},
	{
		imageUrl: "https://avatars.githubusercontent.com/u/20110627",
		profileUrl: "https://github.com/tomonarifeehan",
	},
	{
		imageUrl: "https://avatars.githubusercontent.com/u/106103625",
		profileUrl: "https://github.com/BankkRoll",
	},
	{
		imageUrl: "https://avatars.githubusercontent.com/u/59228569",
		profileUrl: "https://github.com/safethecode",
	},
	{
		imageUrl: "https://avatars.githubusercontent.com/u/59442788",
		profileUrl: "https://github.com/sanjay-mali",
	},
	{
		imageUrl: "https://avatars.githubusercontent.com/u/89768406",
		profileUrl: "https://github.com/itsarghyadas",
	},
];

export async function HeroSection() {
	const t = await getTranslations("hero");

	return (
		<section id="hero" className="relative overflow-hidden">
			<div
				aria-hidden
				className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_60%_50%_at_50%_-10%,rgba(0,113,227,0.14),transparent)]"
			/>

			<div className="mx-auto max-w-6xl px-6 pt-20 pb-16 sm:pt-28 sm:pb-24 lg:px-8 lg:pt-32">
				<HeroMotion className="mx-auto flex max-w-3xl flex-col items-center gap-6 text-center">
					<Badge
						variant="default"
						className="rounded-full px-4 py-1.5 text-xs font-medium"
					>
						{t("badge")}
					</Badge>

					<h1 className="text-5xl font-semibold tracking-tight text-balance sm:text-6xl md:text-7xl">
						{t.rich("title", {
							line: () => <br />,
							highlight: (chunks) => (
								<span className="text-primary">{chunks}</span>
							),
						})}
					</h1>

					<p className="max-w-2xl text-lg leading-relaxed text-muted-foreground text-balance md:text-xl">
						{t("description")}
					</p>

					<HeroActions />

					<div className="flex flex-col items-center justify-center gap-2 pt-8">
						<AvatarCircles
							avatarUrls={avatars}
							numPeople={99}
							priority
						/>
						<p className="text-sm text-muted-foreground">
							{t("trustedBy")}
						</p>
					</div>
				</HeroMotion>
			</div>
		</section>
	);
}
