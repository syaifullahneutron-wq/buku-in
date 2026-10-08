"use client";

import { useState } from "react";
import { PricingPlans } from "../PricingPlans/PricingPlans";

export function PricingPlansClient() {
	const [isYearlyChecked, setIsYearlyChecked] = useState(true);

	return (
		<PricingPlans
			hideButtons
			checked={isYearlyChecked}
			onCheckedChange={setIsYearlyChecked}
		/>
	);
}
