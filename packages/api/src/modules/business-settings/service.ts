import { auth } from "@repo/auth";
import { $Enums, db } from "@repo/database";
import type {
	AdminCreateData,
	AuditLogQueryData,
	BusinessProfileInputData,
} from "@repo/validations/business-settings";
import { fail } from "../../lib/http";

export async function getBusinessProfile(userId: string) {
	return db.businessProfile.findUnique({ where: { userId } });
}

export async function upsertBusinessProfile(
	userId: string,
	data: BusinessProfileInputData,
) {
	const before = await db.businessProfile.findUnique({ where: { userId } });
	const profile = await db.businessProfile.upsert({
		where: { userId },
		create: { userId, ...data },
		update: data,
	});
	await db.auditLog.create({
		data: {
			userId,
			action: before ? "UPDATE" : "CREATE",
			entity: "business_profile",
			entityId: profile.id,
			oldValues: before
				? {
						businessName: before.businessName,
						address: before.address,
						phone: before.phone,
					}
				: undefined,
			newValues: {
				businessName: profile.businessName,
				address: profile.address,
				phone: profile.phone,
			},
		},
	});
	return profile;
}

export async function listAdmins(ownerId: string) {
	const admins = await db.user.findMany({
		where: { id: { not: ownerId } },
		orderBy: { createdAt: "desc" },
		select: {
			id: true,
			name: true,
			username: true,
			email: true,
			appRole: true,
			isBanned: true,
			createdAt: true,
		},
	});
	return admins;
}

export async function createAdmin(data: AdminCreateData) {
	const email = data.email ?? `${data.username}@buku-in.local`;
	const existing = await db.user.findUnique({ where: { email } });
	if (existing) {
		fail(400, "Email atau username sudah dipakai");
	}
	try {
		const result = await auth.api.signUpEmail({
			body: {
				name: data.name,
				email,
				password: data.password,
				username: data.username,
				hasOnboarded: true,
				role: $Enums.Role.USER,
				appRole: $Enums.AppRole.ADMIN,
				isBanned: false,
			},
		});
		if (!result?.user) {
			fail(500, "Gagal membuat akun admin");
		}
		await db.user.update({
			where: { id: result.user.id },
			data: { appRole: $Enums.AppRole.ADMIN },
		});
		return {
			id: result.user.id,
			name: data.name,
			username: data.username,
			email,
		};
	} catch (error) {
		if (error instanceof Error && error.message.includes("already")) {
			fail(400, "Username sudah dipakai");
		}
		throw error;
	}
}

export async function setAdminActive(
	ownerId: string,
	adminId: string,
	isActive: boolean,
) {
	if (ownerId === adminId) {
		fail(400, "Tidak dapat menonaktifkan akun sendiri");
	}
	const user = await db.user.findUnique({ where: { id: adminId } });
	if (!user) fail(404, "Admin tidak ditemukan");
	if (user.appRole === $Enums.AppRole.OWNER) {
		fail(400, "Tidak dapat menonaktifkan Owner");
	}
	await db.user.update({
		where: { id: adminId },
		data: { isBanned: !isActive },
	});
	return { success: true as const };
}

export async function listAuditLogs(userId: string, query: AuditLogQueryData) {
	return db.auditLog.findMany({
		where: { userId, ...(query.entity ? { entity: query.entity } : {}) },
		orderBy: { createdAt: "desc" },
		take: query.limit,
	});
}

// Backup: full export of the shop's own data as JSON.
export async function exportAllData(userId: string) {
	const [
		balances,
		movements,
		incomes,
		expenses,
		shifts,
		rentCharges,
		employees,
		payrollPeriods,
		businessProfile,
	] = await Promise.all([
		db.balanceAccount.findMany({ where: { userId } }),
		db.balanceMovement.findMany({ where: { userId } }),
		db.income.findMany({ where: { userId } }),
		db.expense.findMany({ where: { userId } }),
		db.shiftRecap.findMany({ where: { userId } }),
		db.rentCharge.findMany({ where: { userId } }),
		db.employee.findMany({ where: { userId } }),
		db.payrollPeriod.findMany({
			where: { userId },
			include: { items: true, payments: true },
		}),
		db.businessProfile.findUnique({ where: { userId } }),
	]);

	return {
		exportedAt: new Date().toISOString(),
		businessProfile,
		balances,
		movements,
		incomes,
		expenses,
		shifts,
		rentCharges,
		employees,
		payrollPeriods,
	};
}
