import { sendEmail, MagicLinkSignIn, EmailOtpSignIn } from "@repo/mail";
import { $Enums, db } from "@repo/database";
import {
	env,
	isAppleOAuthConfigured,
	isGithubOAuthConfigured,
} from "@repo/env";
import {
	defaultLocale,
	getMailMessages,
	isLocale,
	localeCookieName,
	localeFromAcceptLanguage,
	type Locale,
} from "@repo/i18n";
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { emailOTP, magicLink, username } from "better-auth/plugins";
import { cookies, headers } from "next/headers";
import { generateAppleClientSecret } from "./social-providers";

async function resolveMailLocale(): Promise<Locale> {
	try {
		const cookieStore = await cookies();
		const cookieLocale = cookieStore.get(localeCookieName)?.value;
		if (isLocale(cookieLocale)) return cookieLocale;
		const headerStore = await headers();
		return localeFromAcceptLanguage(headerStore.get("accept-language"));
	} catch {
		return defaultLocale;
	}
}

// Public self-service sign-up (OTP/magic link) is closed once the shop exists;
// the Owner creates admins from Manajemen Admin. `/sign-up/email` is gated in
// the Next route so the very first account of an empty database still works.
const signupDisabled = env.ALLOW_PUBLIC_SIGNUP === "false";

const socialProviders: NonNullable<
	Parameters<typeof betterAuth>[0]["socialProviders"]
> = {
	google: {
		clientId: env.GOOGLE_CLIENT_ID,
		clientSecret: env.GOOGLE_CLIENT_SECRET,
	},
};

if (isGithubOAuthConfigured()) {
	socialProviders.github = {
		clientId: env.GITHUB_CLIENT_ID!,
		clientSecret: env.GITHUB_CLIENT_SECRET!,
	};
}

if (isAppleOAuthConfigured()) {
	socialProviders.apple = async () => ({
		clientId: env.APPLE_CLIENT_ID!,
		clientSecret: await generateAppleClientSecret({
			clientId: env.APPLE_CLIENT_ID!,
			teamId: env.APPLE_TEAM_ID!,
			keyId: env.APPLE_KEY_ID!,
			privateKey: env.APPLE_PRIVATE_KEY!,
		}),
	});
}

export const auth = betterAuth({
	rateLimit: {
		enabled: !env.SMTP_HOST,
		window: 60,
		max: 200,
		customRules: {
			"/magic-link/*": {
				window: 3600,
				max: 3,
			},
			"/email-otp/*": {
				window: 3600,
				max: 5,
			},
		},
	},
	secret: env.BETTER_AUTH_SECRET,
	user: {
		additionalFields: {
			hasOnboarded: {
				type: "boolean",
				default: false,
			},
			role: {
				type: "string",
				default: $Enums.Role.USER,
			},
			appRole: {
				type: "string",
				default: $Enums.AppRole.ADMIN,
			},
			isBanned: {
				type: "boolean",
				default: false,
			},
			mobile: {
				type: "string",
				required: false,
			},
		},
	},
	trustedOrigins: [
		env.NEXT_PUBLIC_APP_URL,
		env.NEXT_PUBLIC_SAAS_URL,
		env.NEXT_PUBLIC_MARKETING_URL,
		"https://appleid.apple.com",
	],
	allowedDevOrigins: [
		env.NEXT_PUBLIC_APP_URL,
		env.NEXT_PUBLIC_SAAS_URL,
		env.NEXT_PUBLIC_MARKETING_URL,
	],
	cookieCache: {
		enabled: true,
		maxAge: 5 * 60,
	},
	database: prismaAdapter(db, {
		provider: "postgresql",
	}),
	emailAndPassword: {
		enabled: true,
		requireEmailVerification: false,
	},
	databaseHooks: {
		user: {
			create: {
				// The first account of a fresh install is the shop owner.
				after: async (user) => {
					const count = await db.user.count();
					if (count === 1) {
						await db.user.update({
							where: { id: user.id },
							data: { appRole: $Enums.AppRole.OWNER },
						});
					}
				},
			},
		},
	},
	socialProviders,
	plugins: [
		username(),
		magicLink({
			disableSignUp: signupDisabled,
			sendMagicLink: async ({ email, url }) => {
				const locale = await resolveMailLocale();
				const messages = await getMailMessages(locale);
				await sendEmail({
					email: [email],
					subject: messages.magicLink.subject,
					react: MagicLinkSignIn({
						email,
						url,
						locale,
						copy: messages.magicLink,
					}),
				});
			},
		}),
		emailOTP({
			disableSignUp: signupDisabled,
			otpLength: 6,
			expiresIn: 300,
			allowedAttempts: 5,
			async sendVerificationOTP({ email, otp, type }) {
				if (type !== "sign-in") {
					return;
				}
				const locale = await resolveMailLocale();
				const messages = await getMailMessages(locale);
				await sendEmail({
					email: [email],
					subject: messages.emailOtp.subject,
					react: EmailOtpSignIn({
						email,
						otp,
						locale,
						copy: messages.emailOtp,
					}),
				});
			},
		}),
		nextCookies(),
	],
});

export {
	getEnabledSocialProviders,
	type SocialProviderId,
} from "./social-providers";
