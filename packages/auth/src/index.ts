import { sendEmail, MagicLinkSignIn, EmailOtpSignIn } from "@repo/mail";
import { $Enums, db } from "@repo/database";
import {
	env,
	isAppleOAuthConfigured,
	isGithubOAuthConfigured,
	isGoogleOAuthConfigured,
	isPublicSignupDisabled,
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
import { APIError, createAuthMiddleware } from "better-auth/api";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { emailOTP, magicLink, username } from "better-auth/plugins";
import { createWindowLimiter } from "@repo/shared/ratelimit";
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
// Production defaults to closed; set ALLOW_PUBLIC_SIGNUP=true to open it.
const signupDisabled = isPublicSignupDisabled();

// PRD 5.C: 5 failed logins lock the identifier for 15 minutes.
const LOGIN_LOCK_WINDOW_MS = 15 * 60 * 1000;
const LOGIN_MAX_FAILURES = 5;
const SIGN_IN_PATHS = new Set([
	"/sign-in/email",
	"/sign-in/email-otp",
	"/sign-in/username",
]);
// Endpoints that send a code or link to the address in the body.
const CODE_SEND_PATHS = new Set([
	"/sign-in/magic-link",
	"/email-otp/send-verification-otp",
	"/email-otp/request-password-reset",
	"/request-password-reset",
]);
// Everyone in the shop shares one connection, so the per-IP bucket is only a
// loose backstop; the per-account limit below (and the 5-failure lock) is what
// actually protects an account.
const IP_BACKSTOP = { window: 60, max: 60 };
const codeSendLimited = createWindowLimiter(60 * 60 * 1000, 5);

/** The username/password and OTP forms identify the account differently. */
function loginIdentifier(body: unknown) {
	if (!body || typeof body !== "object") return undefined;
	const { email, username } = body as { email?: unknown; username?: unknown };
	const value = typeof email === "string" ? email : username;
	return typeof value === "string" ? value.trim().toLowerCase() : undefined;
}

function requestClient(ctx: { request?: Request }) {
	const headers = ctx.request?.headers;
	return {
		ipAddress:
			headers?.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null,
		userAgent: headers?.get("user-agent") ?? null,
	};
}

const socialProviders: NonNullable<
	Parameters<typeof betterAuth>[0]["socialProviders"]
> = {};

if (isGoogleOAuthConfigured()) {
	socialProviders.google = {
		clientId: env.GOOGLE_CLIENT_ID!,
		clientSecret: env.GOOGLE_CLIENT_SECRET!,
	};
}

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

// A phone on the shop's Wi-Fi loads the dev server by the machine's LAN IP, so
// that origin must be trusted too — otherwise the login POST gets a 403 CSRF.
// Wildcards for private ranges only, and only outside production.
const lanOrigins =
	env.NODE_ENV === "production" ? [] : ["http://192.168.*", "http://10.*"];

export const auth = betterAuth({
	hooks: {
		before: createAuthMiddleware(async (ctx) => {
			if (CODE_SEND_PATHS.has(ctx.path)) {
				const identifier = loginIdentifier(ctx.body);
				if (identifier && codeSendLimited(identifier)) {
					throw new APIError("TOO_MANY_REQUESTS", {
						message: "Terlalu banyak permintaan kode. Coba lagi 1 jam lagi.",
					});
				}
			}
			if (!SIGN_IN_PATHS.has(ctx.path)) return;
			const identifier = loginIdentifier(ctx.body);
			if (!identifier) return;
			const failures = await db.loginAttempt.count({
				where: {
					email: identifier,
					success: false,
					createdAt: {
						gte: new Date(Date.now() - LOGIN_LOCK_WINDOW_MS),
					},
				},
			});
			if (failures >= LOGIN_MAX_FAILURES) {
				throw new APIError("TOO_MANY_REQUESTS", {
					message:
						"Terlalu banyak percobaan login. Coba lagi 15 menit lagi.",
				});
			}
		}),
		after: createAuthMiddleware(async (ctx) => {
			if (!SIGN_IN_PATHS.has(ctx.path)) return;
			const identifier = loginIdentifier(ctx.body);
			if (!identifier) return;
			const returned = ctx.context.returned;
			const failed =
				returned instanceof APIError
					? returned.statusCode >= 400
					: returned instanceof Response
						? !returned.ok
						: false;
			if (!failed) {
				await db.loginAttempt.deleteMany({
					where: { email: identifier, success: false },
				});
				return;
			}
			await db.loginAttempt.create({
				data: {
					email: identifier,
					success: false,
					...requestClient(ctx),
				},
			});
		}),
	},
	rateLimit: {
		enabled: !env.SMTP_HOST,
		window: IP_BACKSTOP.window,
		max: IP_BACKSTOP.max,
		// Better Auth's built-in sign-in rules are 3 per 10s per IP, which a
		// shift change on one shop Wi-Fi trips. The per-account rules above
		// (5 failures / 15 min, 5 code sends / hour) do the real work.
		customRules: {
			"/sign-in/*": { window: 10, max: 15 },
			"/email-otp/*": { window: 60, max: 30 },
		},
	},
	secret: env.BETTER_AUTH_SECRET,
	user: {
		additionalFields: {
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
		"https://appleid.apple.com",
		...lanOrigins,
	],
	allowedDevOrigins: [env.NEXT_PUBLIC_APP_URL, env.NEXT_PUBLIC_SAAS_URL],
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
		// PRD 4.A: password recovery (and Owner invitations) use this link.
		async sendResetPassword({ user, url }) {
			const locale = await resolveMailLocale();
			const messages = await getMailMessages(locale);
			await sendEmail({
				email: [user.email],
				subject: messages.passwordReset.subject,
				react: MagicLinkSignIn({
					email: user.email,
					url,
					locale,
					copy: messages.passwordReset,
				}),
			});
		},
	},
	databaseHooks: {
		user: {
			create: {
				// Closing sign-up in the plugin config also blocks the FIRST
				// account, which left fresh installs with no way in (the
				// sign-up page has no password form). Gate on the database
				// instead: only an empty install may create a user.
				before: async () => {
					if (signupDisabled && (await db.user.count()) > 0) {
						throw new APIError("FORBIDDEN", {
							message:
								"Pendaftaran ditutup. Minta Owner membuatkan akun.",
						});
					}
				},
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
		session: {
			create: {
				// PRD 4.B: signing in for the first time is how an invited admin
				// confirms the invitation.
				after: async (session) => {
					await db.user.updateMany({
						where: { id: session.userId, inviteAcceptedAt: null },
						data: { inviteAcceptedAt: new Date() },
					});
				},
			},
		},
	},
	socialProviders,
	plugins: [
		username(),
		magicLink({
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

// Used by Owner-created admin accounts: the invite email lets the admin choose
// their own password, so the stored credential is a throwaway hash.
export { hashPassword } from "better-auth/crypto";

export {
	getEnabledSocialProviders,
	type SocialProviderId,
} from "./social-providers";
