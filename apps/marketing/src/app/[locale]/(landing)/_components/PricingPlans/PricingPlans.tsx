import { SUBSCRIPTION_PLANS } from "@repo/payments/plans";

import { PricingCard } from "../PricingCard/PricingCard";
import { PricingSwitch } from "../PricingSwitch/PricingSwitch";

type PricingPlansProps = {
	checked: boolean;
	onCheckedChange: (checked: boolean) => void;
	hideButtons?: boolean;
};

export function PricingPlans({
	checked,
	onCheckedChange,
	hideButtons,
}: PricingPlansProps) {
	return (
		<section className="mt-12 flex flex-col items-center gap-6">
			<PricingSwitch
				checked={checked}
				onCheckedChange={onCheckedChange}
			/>
			<section className="mt-4 flex w-full flex-col items-center justify-center gap-6 lg:flex-row">
				{SUBSCRIPTION_PLANS.map((plan) => (
					<PricingCard
						key={plan.name}
						hideButtons={hideButtons}
						isYearlyChecked={checked}
						subscriptionPlan={plan}
					/>
				))}
			</section>
		</section>
	);
}
