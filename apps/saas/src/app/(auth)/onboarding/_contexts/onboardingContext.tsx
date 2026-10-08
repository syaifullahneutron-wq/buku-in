"use client";

import { createContext, useContext, useReducer } from "react";
import {
	SubscriptionPlanInterval,
	SubscriptionPlanName,
} from "@repo/payments/plans";
import { OnboardingState, OnboardingActions } from "@/app/(auth)/onboarding/_types/onboarding.types";

const initialState: OnboardingState = {
	name: "",
	mobile: "",
	plan: SubscriptionPlanName.STARTER,
	interval: SubscriptionPlanInterval.MONTHLY,
};

function onboardingReducer(
	state: OnboardingState,
	action: OnboardingActions
): OnboardingState {
	switch (action.type) {
		case "CHANGE_NAME":
			return { ...state, ...action.payload };
		case "CHANGE_MOBILE":
			return { ...state, ...action.payload };
		case "CHANGE_PLAN_AND_INTERVAL":
			return { ...state, ...action.payload };
		default:
			return state;
	}
}

const OnboardingContext = createContext<{
	onboardingState: OnboardingState;
	dispatchOnboarding: React.Dispatch<OnboardingActions>;
} | null>(null);

export function OnboardingContextProvider({
	children,
}: {
	children: React.ReactNode;
}) {
	const [onboardingState, dispatchOnboarding] = useReducer(
		onboardingReducer,
		initialState
	);

	return (
		<OnboardingContext.Provider
			value={{ onboardingState, dispatchOnboarding }}
		>
			{children}
		</OnboardingContext.Provider>
	);
}

export function useOnboardingContext() {
	const context = useContext(OnboardingContext);
	if (!context) {
		throw new Error(
			"useOnboardingContext must be used within OnboardingContextProvider"
		);
	}
	return context;
}
