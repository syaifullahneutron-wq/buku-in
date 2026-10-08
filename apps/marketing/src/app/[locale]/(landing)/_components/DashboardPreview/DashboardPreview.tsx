"use client";

import { motion } from "framer-motion";
import { useTranslations } from "next-intl";

import { cn } from "@repo/ui/cn";

const bars = [40, 65, 50, 80, 60, 95, 70, 85, 55, 90, 75, 100];

export function DashboardPreview() {
	const t = useTranslations("preview");
	const navItems = [
		t("overview"),
		t("analytics"),
		t("customers"),
		t("billing"),
		t("settings"),
	];
	const stats = [
		{ label: t("mrr"), value: "$12,480" },
		{ label: t("users"), value: "3,204" },
		{ label: t("churn"), value: "1.2%" },
	];
	return (
		<div className="mx-auto max-w-5xl rounded-2xl border border-border/60 bg-card shadow-2xl shadow-primary/10">
			<div className="flex items-center gap-2 border-b border-border/60 px-4 py-3">
				<div className="flex gap-1.5">
					<span className="size-2.5 rounded-full bg-destructive/70" />
					<span className="size-2.5 rounded-full bg-chart-3/70" />
					<span className="size-2.5 rounded-full bg-chart-2/70" />
				</div>
				<div className="mx-auto flex items-center gap-1.5 rounded-full bg-muted px-3 py-1 text-xs text-muted-foreground">
					<span className="relative flex size-1.5">
						<span className="absolute inline-flex size-full animate-ping rounded-full bg-chart-2 opacity-75" />
						<span className="relative inline-flex size-1.5 rounded-full bg-chart-2" />
					</span>
					{t("url")}
				</div>
			</div>

			<div className="flex flex-col gap-4 p-4 sm:flex-row sm:p-6">
				<div className="hidden w-40 shrink-0 flex-col gap-2 sm:flex">
					{navItems.map((item, i) => (
						<div
							key={item}
							className={cn(
								"rounded-lg px-3 py-2 text-xs font-medium",
								i === 0
									? "bg-primary/10 text-primary"
									: "text-muted-foreground",
							)}
						>
							{item}
						</div>
					))}
				</div>

				<div className="flex-1 space-y-4">
					<div className="grid grid-cols-3 gap-3">
						{stats.map((stat) => (
							<div
								key={stat.label}
								className="rounded-xl border border-border/60 bg-background p-3"
							>
								<p className="text-[11px] text-muted-foreground">
									{stat.label}
								</p>
								<p className="mt-1 text-lg font-semibold">
									{stat.value}
								</p>
							</div>
						))}
					</div>

					<div className="flex h-32 items-end gap-2 rounded-xl border border-border/60 bg-background p-4 sm:h-40">
						{bars.map((h, i) => (
							<motion.div
								key={i}
								className="flex-1 rounded-t-sm bg-primary/70"
								initial={{ height: "8%" }}
								whileInView={{ height: `${h}%` }}
								viewport={{ once: true, margin: "-80px" }}
								transition={{
									duration: 0.6,
									delay: 0.4 + i * 0.04,
									ease: "easeOut",
								}}
							/>
						))}
					</div>
				</div>
			</div>
		</div>
	);
}
