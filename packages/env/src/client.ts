import { z } from "zod";

export const clientEnvSchema = z.object({
	NEXT_PUBLIC_APP_URL: z.string().nonempty(),
	NEXT_PUBLIC_SAAS_URL: z.string().nonempty(),
	NEXT_PUBLIC_MARKETING_URL: z.string().nonempty(),
	NEXT_PUBLIC_DOCS_URL: z.string().nonempty(),
	/** Empty string disables Sentry on the client. */
	NEXT_PUBLIC_SENTRY_DSN: z.string().default(""),
	/** Empty string disables PostHog on the client. */
	NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN: z.string().default(""),
	NEXT_PUBLIC_POSTHOG_HOST: z.string().default("https://us.i.posthog.com"),
	NEXT_PUBLIC_ENABLE_SENTRY: z.enum(["true", "false"]).default("true"),
	NEXT_PUBLIC_ENABLE_POSTHOG: z.enum(["true", "false"]).default("true"),
});

export const clientEnv = clientEnvSchema.parse({
	NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
	NEXT_PUBLIC_SAAS_URL: process.env.NEXT_PUBLIC_SAAS_URL,
	NEXT_PUBLIC_MARKETING_URL: process.env.NEXT_PUBLIC_MARKETING_URL,
	NEXT_PUBLIC_DOCS_URL: process.env.NEXT_PUBLIC_DOCS_URL,
	NEXT_PUBLIC_SENTRY_DSN: process.env.NEXT_PUBLIC_SENTRY_DSN ?? "",
	NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN:
		process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN ?? "",
	NEXT_PUBLIC_POSTHOG_HOST:
		process.env.NEXT_PUBLIC_POSTHOG_HOST ?? "https://us.i.posthog.com",
	NEXT_PUBLIC_ENABLE_SENTRY: process.env.NEXT_PUBLIC_ENABLE_SENTRY ?? "true",
	NEXT_PUBLIC_ENABLE_POSTHOG:
		process.env.NEXT_PUBLIC_ENABLE_POSTHOG ?? "true",
});
