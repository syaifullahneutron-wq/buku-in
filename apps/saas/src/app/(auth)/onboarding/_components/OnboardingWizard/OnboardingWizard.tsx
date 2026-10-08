"use client";

import { AnimatePresence } from "framer-motion";
import { Wizard } from "react-use-wizard";
import { OnboardingContextProvider } from "@/app/(auth)/onboarding/_contexts/onboardingContext";
import { StepOne } from "../StepOne/StepOne";
import { StepTwo } from "../StepTwo/StepTwo";
import { StepStatus } from "../StepStatus/StepStatus";

export function OnboardingWizard() {
	return (
		<OnboardingContextProvider>
			<Wizard
				header={<StepStatus />}
				wrapper={<AnimatePresence initial={false} mode="wait" />}
			>
				<StepOne />
				<StepTwo />
			</Wizard>
		</OnboardingContextProvider>
	);
}
