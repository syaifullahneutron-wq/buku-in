"use client";

import { Button } from "@repo/ui/button";
import Link from "next/link";
import { useTranslations } from "next-intl";

export function AccessDenied() {
	const t = useTranslations("dashboard");

	return (
		<div className="absolute inset-0 z-10 top-0 left-0 right-0 bottom-0 rounded-lg flex items-center justify-center">
			<div className="bg-card p-8 rounded-lg shadow-lg text-center max-w-md">
				<h3 className="text-xl font-semibold mb-2">
					{t("accessDeniedTitle")}
				</h3>
				<p className="text-muted-foreground mb-4">
					{t("accessDeniedBody")}
				</p>
				<Button
					className="w-full bg-card hover:bg-sidebar-accent"
					asChild
				>
					<Link href="/dashboard">{t("goDashboard")}</Link>
				</Button>
			</div>
		</div>
	);
}
