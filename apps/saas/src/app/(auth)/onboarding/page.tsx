import { notFound } from "next/navigation";
import { features } from "@repo/shared/features";
import { OnboardingWizard } from "./_components/OnboardingWizard/OnboardingWizard";

export default function OnboardingPage() {
	if (!features.onboardingFlow) {
		return notFound();
	}

	return (
		<div className="flex w-full min-h-screen items-center justify-center bg-background p-4">
			<div className="w-full max-w-5xl">
				<OnboardingWizard />
			</div>
		</div>
	);
}
