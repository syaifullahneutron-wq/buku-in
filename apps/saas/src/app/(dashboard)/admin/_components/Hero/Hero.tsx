"use client";

import { Button } from "@repo/ui/button";
import { DatePickerWithRange } from "@repo/ui/date-range-picker";
import { useAdminContext } from "@/app/(dashboard)/admin/_contexts/adminContext";
import React from "react";
import { useTranslations } from "next-intl";

type HeroProps = {
	isPending: boolean;
	onGenerateClick: () => void;
};

export function Hero({ isPending, onGenerateClick }: HeroProps) {
	const t = useTranslations("admin");
	const { dateRange, setDateRange } = useAdminContext();
	return (
		<>
			<h1 className="p-4 text-2xl font-semibold tracking-tight md:text-3xl">
				{t("overview")}
			</h1>

			<div className="flex flex-wrap gap-2 md:items-center">
				<DatePickerWithRange date={dateRange} setDate={setDateRange} />
				<Button disabled={isPending} onClick={onGenerateClick}>
					{t("generate")}
				</Button>
			</div>
		</>
	);
}
