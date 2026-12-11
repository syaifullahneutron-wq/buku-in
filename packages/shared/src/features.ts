export enum PaymentProvider {
	Mayar = "mayar",
	Polar = "polar",
	Midtrans = "midtrans",
	Doku = "doku",
}

export type Features = {
	readonly onboardingFlow: boolean;
	readonly paymentsProvider: PaymentProvider;
	readonly apiDocs: boolean;
	readonly sentry: boolean;
	readonly posthog: boolean;
};

export const features: Features = {
	onboardingFlow: false,
	paymentsProvider: PaymentProvider.Mayar,
	apiDocs: process.env.NODE_ENV !== "production",
	sentry: process.env.NEXT_PUBLIC_ENABLE_SENTRY !== "false",
	posthog: process.env.NEXT_PUBLIC_ENABLE_POSTHOG !== "false",
};
