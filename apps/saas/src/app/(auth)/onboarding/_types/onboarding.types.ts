import { Name, Mobile, PlanAndInterval } from "@repo/validations/onboarding";

export type OnboardingState = Name & Mobile & PlanAndInterval;

export type ChangeName = {
	type: "CHANGE_NAME";
	payload: Name;
};

export type ChangeMobile = {
	type: "CHANGE_MOBILE";
	payload: Mobile;
};

export type ChangePlanAndInterval = {
	type: "CHANGE_PLAN_AND_INTERVAL";
	payload: PlanAndInterval;
};

export type OnboardingActions =
	| ChangeName
	| ChangeMobile
	| ChangePlanAndInterval;
