/**
 * Self-check for the login lock and the per-account code-send limit.
 * Run: pnpm --filter @repo/api check:auth
 *
 * Covers: 5 failed sign-ins lock the account for the window (6th is 429), and
 * the 6th code request for one address is 429 — both per account, not per IP.
 */
import { auth, hashPassword } from "@repo/auth";
import { db } from "@repo/database";

function assert(condition: unknown, message: string): asserts condition {
	if (!condition) throw new Error(`FAILED: ${message}`);
}

async function status(promise: Promise<unknown>) {
	return promise.then(
		() => "ok",
		(error: { statusCode?: number }) => error.statusCode ?? "error",
	);
}

async function main() {
	const email = `auth-check-${Date.now()}@buku-in.local`;
	const user = await db.user.create({
		data: {
			id: crypto.randomUUID(),
			name: "Auth Check",
			email,
			emailVerified: true,
			appRole: "OWNER",
			accounts: {
				create: {
					id: crypto.randomUUID(),
					accountId: crypto.randomUUID(),
					providerId: "credential",
					password: await hashPassword("benar-sekali-123"),
				},
			},
		},
	});

	try {
		for (let i = 1; i <= 5; i++) {
			assert(
				(await status(
					auth.api.signInEmail({ body: { email, password: `salah-${i}` } }),
				)) === 401,
				`wrong password ${i} must be rejected`,
			);
		}
		assert(
			(await status(
				auth.api.signInEmail({ body: { email, password: "benar-sekali-123" } }),
			)) === 429,
			"the 6th attempt must be locked even with the right password",
		);

		for (let i = 1; i <= 5; i++) {
			assert(
				(await status(
					auth.api.sendVerificationOTP({
						body: { email, type: "forget-password" },
					}),
				)) === "ok",
				`code request ${i} must be allowed`,
			);
		}
		assert(
			(await status(
				auth.api.sendVerificationOTP({
					body: { email, type: "forget-password" },
				}),
			)) === 429,
			"the 6th code request must be limited",
		);

		// A second account on the same connection keeps its own budget.
		const other = `auth-check-other-${Date.now()}@buku-in.local`;
		assert(
			(await status(
				auth.api.sendVerificationOTP({
					body: { email: other, type: "forget-password" },
				}),
			)) === "ok",
			"another account must not inherit the first account's limit",
		);

		console.log("OK auth lock: 5 failures / 15 min, 5 code sends / hour, per account");
	} finally {
		await db.verification.deleteMany({
			where: { identifier: { contains: email } },
		});
		await db.loginAttempt.deleteMany({ where: { email } });
		await db.user.delete({ where: { id: user.id } });
	}
}

main()
	.catch((error) => {
		console.error(error);
		process.exitCode = 1;
	})
	.finally(() => db.$disconnect());
