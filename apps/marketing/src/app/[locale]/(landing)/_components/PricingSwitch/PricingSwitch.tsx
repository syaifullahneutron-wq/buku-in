"use client";

import { Label } from "@repo/ui/label";
import { Switch } from "@repo/ui/switch";
import { useTranslations } from "next-intl";

type PricingSwitchProps = {
	checked: boolean;
	onCheckedChange: (checked: boolean) => void;
};

export function PricingSwitch({
	checked,
	onCheckedChange,
}: PricingSwitchProps) {
	const t = useTranslations("pricing");

	return (
		<div className="flex items-center gap-3">
			<Label className="text-sm font-medium" htmlFor="pricing">
				{t("monthly")}
			</Label>
			<Switch
				checked={checked}
				id="pricing"
				onCheckedChange={onCheckedChange}
			/>
			<Label className="text-sm font-medium" htmlFor="pricing">
				{t("yearly")}
			</Label>
		</div>
	);
}
