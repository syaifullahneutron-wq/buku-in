import { z } from "zod";

// Accepts an empty string (as `.env` placeholder files commonly have) as "not set".
const optionalNonEmptyString = z
	.string()
	.optional()
	.transform((value) => (value && value.length > 0 ? value : undefined));

export const envSchema = z.object({
	NEXT_PUBLIC_APP_URL: z.url("Must be a valid URL").min(1),
	NEXT_PUBLIC_SAAS_URL: z.url("Must be a valid URL").min(1),
	NEXT_PUBLIC_MARKETING_URL: z.url("Must be a valid URL").min(1),
	NEXT_PUBLIC_DOCS_URL: z.url("Must be a valid URL").min(1),
	NODE_ENV: z
		.enum(["development", "production", "test"])
		.default("development"),
	DATABASE_URL: z.url("Must be a valid database URL").min(1),
	DIRECT_URL: z.url("Must be a valid database URL").min(1),
	POSTGRES_PORT: z
		.string()
		.regex(/^\d+$/, "Must be a valid port number")
		.min(1),
	BETTER_AUTH_SECRET: z.string().min(32, "Must be at least 32 characters"),
	MAYAR_API_KEY: optionalNonEmptyString,
	MAYAR_WEBHOOK_SECRET: optionalNonEmptyString,
	POLAR_ACCESS_TOKEN: optionalNonEmptyString,
	POLAR_WEBHOOK_SECRET: optionalNonEmptyString,
	POLAR_ORGANIZATION_ID: optionalNonEmptyString,
	MIDTRANS_SERVER_KEY: optionalNonEmptyString,
	MIDTRANS_CLIENT_KEY: optionalNonEmptyString,
	MIDTRANS_WEBHOOK_SECRET: optionalNonEmptyString,
	MIDTRANS_IS_PRODUCTION: z
		.enum(["true", "false"])
		.optional()
		.default("false"),
	DOKU_CLIENT_ID: optionalNonEmptyString,
	DOKU_SECRET_KEY: optionalNonEmptyString,
	DOKU_WEBHOOK_SECRET: optionalNonEmptyString,
	DOKU_IS_PRODUCTION: z.enum(["true", "false"]).optional().default("false"),
	GOOGLE_CLIENT_ID: optionalNonEmptyString,
	GOOGLE_CLIENT_SECRET: optionalNonEmptyString,
	GITHUB_CLIENT_ID: optionalNonEmptyString,
	GITHUB_CLIENT_SECRET: optionalNonEmptyString,
	APPLE_CLIENT_ID: optionalNonEmptyString,
	APPLE_TEAM_ID: optionalNonEmptyString,
	APPLE_KEY_ID: optionalNonEmptyString,
	APPLE_PRIVATE_KEY: optionalNonEmptyString,
	RESEND_KEY: z.string().min(1, "Required"),
	RESEND_EMAIL_DOMAIN: z.string().email("Must be a valid email").min(1),
	SMTP_HOST: optionalNonEmptyString,
	SMTP_PORT: z
		.string()
		.regex(/^\d+$/, "Must be a valid port number")
		.optional(),
	SMTP_USER: optionalNonEmptyString,
	SMTP_PASS: optionalNonEmptyString,
	MAILPIT_URL: z.url("Must be a valid URL").optional(),
	SENTRY_AUTH_TOKEN: optionalNonEmptyString,
	NEXT_PUBLIC_SENTRY_DSN: z.string().optional().default(""),
	// Shared secret for the rent scheduler cron endpoint.
	CRON_SECRET: optionalNonEmptyString,
	// Production defaults to closed so only the seeded Owner can exist; the first
	// account of an empty database still becomes OWNER.
	ALLOW_PUBLIC_SIGNUP: z.enum(["true", "false"]).optional(),
});

export function isMidtransProduction() {
	return env.MIDTRANS_IS_PRODUCTION === "true";
}

export function isDokuProduction() {
	return env.DOKU_IS_PRODUCTION === "true";
}

export function isGoogleOAuthConfigured() {
	return Boolean(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET);
}

export function isGithubOAuthConfigured() {
	return Boolean(env.GITHUB_CLIENT_ID && env.GITHUB_CLIENT_SECRET);
}

/** Production stays closed unless explicitly opened with ALLOW_PUBLIC_SIGNUP=true. */
export function isPublicSignupDisabled() {
	return (
		env.ALLOW_PUBLIC_SIGNUP === "false" ||
		(env.ALLOW_PUBLIC_SIGNUP === undefined && env.NODE_ENV === "production")
	);
}

export function isAppleOAuthConfigured() {
	return Boolean(
		env.APPLE_CLIENT_ID &&
		env.APPLE_TEAM_ID &&
		env.APPLE_KEY_ID &&
		env.APPLE_PRIVATE_KEY,
	);
}

export const env = envSchema.parse(process.env);

export type Env = z.infer<typeof envSchema>;
