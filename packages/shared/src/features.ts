export type Features = {
	readonly apiDocs: boolean;
	readonly sentry: boolean;
	readonly posthog: boolean;
};

export const features: Features = {
	apiDocs: process.env.NODE_ENV !== "production",
	sentry: process.env.NEXT_PUBLIC_ENABLE_SENTRY !== "false",
	posthog: process.env.NEXT_PUBLIC_ENABLE_POSTHOG !== "false",
};