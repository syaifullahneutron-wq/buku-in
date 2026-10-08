"use client";

import { cn } from "@repo/ui/cn";
import { useWizard } from "react-use-wizard";
import { useTranslations } from "next-intl";

export function StepStatus() {
	const t = useTranslations("onboarding");
	const { activeStep, stepCount } = useWizard();

	return (
		<div className="mb-8 flex items-center justify-center">
			<div className="flex space-x-2">
				{Array(stepCount)
					.fill(stepCount)
					.map((step, index) => (
						<div
							key={step + index}
							className={cn(
								"h-1.25 w-10.75 rounded bg-muted md:h-1.75 md:w-17.75",
								{
									"bg-primary": activeStep >= index,
								},
							)}
						/>
					))}
			</div>
			<span className="ml-4 text-sm text-gray-600">
				{t("step", { current: activeStep + 1, total: stepCount })}
			</span>
		</div>
	);
}
