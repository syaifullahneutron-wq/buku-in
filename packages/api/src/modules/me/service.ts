import { auth } from "@repo/auth";
import { db } from "@repo/database";
import type { ChangeNameData, DeleteUserFormData } from "@repo/validations/profile";
import { fail } from "../../lib/http";
import { getSessionFromHeaders } from "../../lib/session";

export async function getCurrentSession(headers: Headers) {
	return getSessionFromHeaders(headers);
}

export async function signOut(headers: Headers) {
	try {
		await auth.api.signOut({ headers });
		return { success: true as const };
	} catch (error) {
		fail(
			500,
			error instanceof Error ? error.message : "Failed to sign out",
		);
	}
}

export async function changeName(userId: string, data: ChangeNameData) {
	try {
		const updatedUser = await db.user.update({
			where: { id: userId },
			data: { name: data.name },
		});
		return { success: true as const, updatedUser };
	} catch {
		fail(500, "Failed to update user name");
	}
}

export async function deleteMyAccount(
	userId: string,
	email: string,
	data: DeleteUserFormData,
) {
	if (data.email !== email) {
		fail(400, "Invalid email address");
	}

	try {
		await db.$transaction([
			db.subscription.deleteMany({ where: { userId } }),
			db.user.delete({ where: { id: userId } }),
		]);
		return { success: true as const };
	} catch {
		fail(500, "Failed to delete user account");
	}
}
