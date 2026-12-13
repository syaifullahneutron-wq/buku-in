import { auth } from "@repo/auth";
import { db } from "@repo/database";
import { safeSessionSchema, type SafeSession } from "@repo/validations/user";
import { fail } from "./http";

/**
 * Shop id used as the owner of every data row. An ADMIN works on its OWNER's
 * data, so both accounts read and write the same shop.
 */
export function shopId(session: SafeSession) {
	return session.user.ownerId ?? session.user.id;
}

export async function getSessionFromHeaders(
	headers: Headers,
): Promise<SafeSession | null> {
	const session = await auth.api.getSession({ headers });

	if (!session) {
		return null;
	}

	const userData = await db.user.findUnique({
		where: { id: session.user.id },
		select: {
			hasOnboarded: true,
			appRole: true,
			username: true,
			ownerId: true,
		},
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
			ownerId: userData.ownerId,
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
