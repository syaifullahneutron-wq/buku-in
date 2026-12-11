import { auth } from "@repo/auth";
import { db } from "@repo/database";
import { safeSessionSchema, type SafeSession } from "@repo/validations/user";
import { fail } from "./http";

export async function getSessionFromHeaders(
	headers: Headers,
): Promise<SafeSession | null> {
	const session = await auth.api.getSession({ headers });

	if (!session) {
		return null;
	}

	const userData = await db.user.findUnique({
		where: { id: session.user.id },
		select: { hasOnboarded: true, appRole: true, username: true },
	});

	if (!userData) {
		return null;
	}

	const safeSession = {
		expiresAt: session.session.expiresAt.toISOString(),
		user: {
			id: session.user.id,
			name: session.user.name,
			email: session.user.email,
			emailVerified: session.user.emailVerified,
			image: session.user.image,
			hasOnboarded: userData.hasOnboarded,
			role: session.user.role,
			appRole: userData.appRole,
			username: userData.username,
			createdAt: session.user.createdAt.toISOString(),
			updatedAt: session.user.updatedAt.toISOString(),
			isBanned: session.user.isBanned,
		},
	};

	const parsed = safeSessionSchema.safeParse(safeSession);
	if (!parsed.success) {
		fail(500, "Failed to parse session");
	}

	return parsed.data;
}
