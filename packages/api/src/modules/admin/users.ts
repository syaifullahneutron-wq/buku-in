import { db } from "@repo/database";
import { $Enums } from "@repo/database";
import type {
	BanUserInputData,
	DeleteUserInputData,
	MakeAdminInputData,
	RemoveAdminInputData,
	UnbanUserInputData,
	UserIdInputData,
	UserSearchInputData,
	UsersListInputData,
} from "@repo/validations/admin";
import { fail } from "../../lib/http";

export async function getUsersList(data: UsersListInputData) {
	const skip = (data.page - 1) * data.limit;

	const [users, totalCount] = await Promise.all([
		db.user.findMany({
			skip,
			take: data.limit,
			orderBy: { createdAt: "desc" },
			select: {
				id: true,
				name: true,
				email: true,
				emailVerified: true,
				image: true,
				hasOnboarded: true,
				role: true,
				isBanned: true,
				createdAt: true,
				updatedAt: true,
			},
		}),
		db.user.count(),
	]);

	const totalPages = Math.ceil(totalCount / data.limit);

	return {
		users,
		pagination: {
			totalPages,
			hasMore: data.page < totalPages,
			currentPage: data.page,
			limit: data.limit,
		},
	};
}

export async function searchUsersByEmail(data: UserSearchInputData) {
	return db.user.findMany({
		where: {
			email: {
				contains: data.email,
				mode: "insensitive",
			},
		},
		take: 10,
		select: {
			id: true,
			email: true,
			name: true,
		},
		orderBy: { email: "asc" },
	});
}

export async function getUserById(data: UserIdInputData) {
	const user = await db.user.findUnique({
		where: { id: data.userId },
		select: {
			id: true,
			name: true,
			email: true,
			emailVerified: true,
			image: true,
			hasOnboarded: true,
			role: true,
			isBanned: true,
			createdAt: true,
			updatedAt: true,
			subscriptions: {
				where: {
					status: {
						in: [
							$Enums.SubscriptionStatus.active,
							$Enums.SubscriptionStatus.trialing,
						],
					},
				},
				take: 1,
				orderBy: { createdAt: "desc" },
				select: {
					id: true,
					status: true,
					productId: true,
					lookupKey: true,
					membershipTierId: true,
					currentPeriodStart: true,
					currentPeriodEnd: true,
					amount: true,
					currency: true,
				},
			},
			bans: {
				orderBy: { createdAt: "desc" },
				select: {
					id: true,
					banReason: true,
					unbanReason: true,
					createdAt: true,
					unbannedAt: true,
					bannedBy: {
						select: { id: true, name: true, email: true },
					},
					unbannedBy: {
						select: { id: true, name: true, email: true },
					},
				},
			},
			performedBans: {
				orderBy: { createdAt: "desc" },
				select: {
					id: true,
					userId: true,
					banReason: true,
					createdAt: true,
					user: {
						select: { id: true, name: true, email: true },
					},
				},
			},
			performedUnbans: {
				orderBy: { unbannedAt: "desc" },
				select: {
					id: true,
					userId: true,
					unbanReason: true,
					unbannedAt: true,
					user: {
						select: { id: true, name: true, email: true },
					},
				},
			},
		},
	});

	if (!user) {
		fail(404, "User not found");
	}

	return {
		...user,
		subscription: user.subscriptions[0] || null,
	};
}

export async function banUser(data: BanUserInputData, adminUserId: string) {
	const user = await db.user.findUnique({
		where: { id: data.userId },
	});

	if (!user) {
		fail(404, "User not found");
	}

	if (user.isBanned) {
		fail(400, "User is already banned");
	}

	await db.$transaction([
		db.user.update({
			where: { id: data.userId },
			data: { isBanned: true },
		}),
		db.ban.create({
			data: {
				userId: data.userId,
				bannedByUserId: adminUserId,
				banReason: data.reason,
			},
		}),
	]);

	return { success: true as const };
}

export async function unbanUser(data: UnbanUserInputData, adminUserId: string) {
	const user = await db.user.findUnique({
		where: { id: data.userId },
		include: {
			bans: {
				where: { unbannedAt: null },
				orderBy: { createdAt: "desc" },
				take: 1,
			},
		},
	});

	if (!user) {
		fail(404, "User not found");
	}

	if (!user.isBanned) {
		fail(400, "User is not banned");
	}

	const activeBan = user.bans[0];
	if (!activeBan) {
		fail(400, "No active ban found");
	}

	await db.$transaction([
		db.user.update({
			where: { id: data.userId },
			data: { isBanned: false },
		}),
		db.ban.update({
			where: { id: activeBan.id },
			data: {
				unbannedByUserId: adminUserId,
				unbanReason: data.reason || null,
				unbannedAt: new Date(),
			},
		}),
	]);

	return { success: true as const };
}

export async function deleteUser(data: DeleteUserInputData, adminUserId: string) {
	const user = await db.user.findUnique({
		where: { id: data.userId },
	});

	if (!user) {
		fail(404, "User not found");
	}

	if (user.id === adminUserId) {
		fail(400, "Cannot delete your own account");
	}

	await db.user.delete({
		where: { id: data.userId },
	});

	return { success: true as const };
}

export async function makeAdmin(data: MakeAdminInputData) {
	const user = await db.user.findUnique({
		where: { id: data.userId },
	});

	if (!user) {
		fail(404, "User not found");
	}

	if (user.role === $Enums.Role.ADMIN) {
		fail(400, "User is already an admin");
	}

	await db.user.update({
		where: { id: data.userId },
		data: { role: $Enums.Role.ADMIN },
	});

	return { success: true as const };
}

export async function removeAdmin(data: RemoveAdminInputData) {
	const user = await db.user.findUnique({
		where: { id: data.userId },
	});

	if (!user) {
		fail(404, "User not found");
	}

	if (user.role === $Enums.Role.USER) {
		fail(400, "User is already a user");
	}

	await db.user.update({
		where: { id: data.userId },
		data: { role: $Enums.Role.USER },
	});

	return { success: true as const };
}
