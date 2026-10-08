"use client";

import { Button } from "@repo/ui/button";
import { ChevronRight } from "lucide-react";
import { useTranslations } from "next-intl";

export function HeroActions() {
	const t = useTranslations("hero");
	const scrollToSection = (sectionId: string) => {
		const element = document.getElementById(sectionId);
		if (element) {
			element.scrollIntoView({ behavior: "smooth" });
		}
	};

	return (
		<div className="flex w-full flex-col items-center gap-3 pt-2 sm:w-auto sm:flex-row sm:gap-6">
			<Button
				size="lg"
				className="h-12 w-full rounded-full px-8 text-base sm:w-auto"
				onClick={() => scrollToSection("cta")}
			>
				{t("startNow")}
			</Button>
			<Button
				size="lg"
				variant="ghost"
				className="group h-12 w-full rounded-full px-6 text-base text-primary hover:bg-transparent hover:text-primary sm:w-auto"
				onClick={() => scrollToSection("features")}
			>
				{t("learnMore")}
				<ChevronRight className="size-4 transition-transform group-hover:translate-x-0.5" />
			</Button>
		</div>
	);
}
