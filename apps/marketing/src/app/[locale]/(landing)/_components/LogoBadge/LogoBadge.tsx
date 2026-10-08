import { Rocket } from "lucide-react";
import React from "react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";

export async function LogoBadge() {
	const t = await getTranslations("footer");

	return (
		<Link
			className="group mb-6 flex w-fit items-center space-x-2 rounded-md border border-border p-2 transition-all hover:shadow-xs"
			href="/"
		>
			<div className="text-xs text-foreground md:text-sm">
				{t("builtWith")}
			</div>
			<Rocket className="size-4 text-primary" />
			<span className="text-xs font-medium text-foreground md:text-sm">
				TurboJet
			</span>
		</Link>
	);
}
