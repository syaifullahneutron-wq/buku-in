import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { auth, hashPassword } from "@repo/auth";
import { $Enums, Prisma, db } from "@repo/database";
import { env } from "@repo/env";
import type {
	AdminCreateData,
	AuditLogQueryData,
	BusinessProfileInputData,
} from "@repo/validations/business-settings";
import { writeAuditTx } from "../../lib/audit";
import { fail } from "../../lib/http";

export async function getBusinessProfile(userId: string) {
	return db.businessProfile.findUnique({ where: { userId } });
}

/** PRD 5.B: recent failed login attempts for the shop's accounts. */
export async function listLoginFailures(ownerId: string) {
	const users = await db.user.findMany({
		where: { OR: [{ id: ownerId }, { ownerId }] },
		select: { email: true },
	});
	return db.loginAttempt.findMany({
		where: {
			success: false,
			email: { in: users.map((user) => user.email.toLowerCase()) },
		},
		orderBy: { createdAt: "desc" },
		take: 20,
	});
}

/** PRD 5.B: login history across the Owner and its admins. */
export async function listLoginSessions(ownerId: string) {
	const users = await db.user.findMany({
		where: { OR: [{ id: ownerId }, { ownerId }] },
		select: {
			id: true,
			name: true,
			username: true,
			email: true,
			appRole: true,
		},
	});
	const sessions = await db.session.findMany({
		where: { userId: { in: users.map((user) => user.id) } },
		orderBy: { createdAt: "desc" },
		take: 100,
		select: {
			id: true,
			userId: true,
			createdAt: true,
			updatedAt: true,
			expiresAt: true,
			ipAddress: true,
			userAgent: true,
		},
	});
	const byId = new Map(users.map((user) => [user.id, user]));
	return sessions.map((session) => ({
		...session,
		user: byId.get(session.userId) ?? null,
	}));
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
						utcOffsetMinutes: before.utcOffsetMinutes,
						shiftReminderHour: before.shiftReminderHour,
					}
				: undefined,
			newValues: {
				businessName: profile.businessName,
				address: profile.address,
				phone: profile.phone,
				utcOffsetMinutes: profile.utcOffsetMinutes,
				shiftReminderHour: profile.shiftReminderHour,
			},
		},
	});
	return profile;
}

export async function listAdmins(ownerId: string) {
	const admins = await db.user.findMany({
		where: { ownerId, appRole: $Enums.AppRole.ADMIN, deletedAt: null },
		orderBy: { createdAt: "desc" },
		select: {
			id: true,
			name: true,
			username: true,
			email: true,
			appRole: true,
			isBanned: true,
			createdAt: true,
			invitedAt: true,
			inviteAcceptedAt: true,
		},
	});
	return admins;
}

export async function createAdmin(ownerId: string, data: AdminCreateData) {
	const existing = await db.user.findUnique({ where: { email: data.email } });
	if (existing) {
		fail(400, "Email atau username sudah dipakai");
	}
	try {
		// PRD 4.A: create the account without signing anyone in — auth.api
		// .signUpEmail would drop the new admin's session cookie on the Owner's
		// browser (nextCookies plugin), so the credential row is written directly.
		const userId = crypto.randomUUID();
		const password = await hashPassword(`invite-${crypto.randomUUID()}`);
		const user = await db.$transaction(async (tx) => {
			const created = await tx.user.create({
				data: {
					id: userId,
					name: data.name,
					email: data.email,
					username: data.username,
					appRole: $Enums.AppRole.ADMIN,
					ownerId,
					// PRD 4.B: the invitation is pending until the admin signs in.
					invitedAt: new Date(),
				},
			});
			await tx.account.create({
				data: {
					id: crypto.randomUUID(),
					accountId: userId,
					providerId: "credential",
					userId,
					password,
				},
			});
			// PRD 5.A: account changes are part of the audit trail.
			await writeAuditTx(tx, ownerId, {
				action: "CREATE",
				entity: "user",
				entityId: userId,
				newValues: {
					name: data.name,
					username: data.username,
					email: data.email,
					appRole: $Enums.AppRole.ADMIN,
				},
				reason: "Owner mengundang Admin",
			});
			return created;
		});
		let invited = true;
		try {
			await auth.api.requestPasswordReset({
				body: {
					email: data.email,
					redirectTo: `${env.NEXT_PUBLIC_SAAS_URL}/reset-password`,
				},
			});
		} catch {
			invited = false;
		}
		return {
			id: user.id,
			name: data.name,
			username: data.username,
			email: data.email,
			invited,
		};
	} catch (error) {
		if (
			error instanceof Prisma.PrismaClientKnownRequestError &&
			error.code === "P2002"
		) {
			fail(400, "Email atau username sudah dipakai");
		}
		throw error;
	}
}

/**
 * PRD 4.B: resend the invitation email for an admin who has not signed in yet.
 * Sending a fresh password-reset link also renews the 7-day window.
 */
export async function resendAdminInvite(ownerId: string, adminId: string) {
	const user = await db.user.findFirst({
		where: { id: adminId, ownerId, deletedAt: null },
	});
	if (!user) fail(404, "Admin tidak ditemukan");
	if (user.appRole === $Enums.AppRole.OWNER) {
		fail(400, "Tidak dapat mengundang Owner");
	}
	if (user.inviteAcceptedAt) {
		fail(400, "Admin sudah mengaktifkan akunnya");
	}
	try {
		await auth.api.requestPasswordReset({
			body: {
				email: user.email,
				redirectTo: `${env.NEXT_PUBLIC_SAAS_URL}/reset-password`,
			},
		});
	} catch {
		fail(503, "Email undangan gagal dikirim");
	}
	const invitedAt = new Date();
	await db.$transaction(async (tx) => {
		await tx.user.update({ where: { id: adminId }, data: { invitedAt } });
		await writeAuditTx(tx, ownerId, {
			action: "UPDATE",
			entity: "user",
			entityId: adminId,
			newValues: { invitedAt: invitedAt.toISOString() },
			reason: "Owner mengirim ulang undangan Admin",
		});
	});
	return { success: true as const };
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
	if (user.ownerId !== ownerId) {
		fail(404, "Admin tidak ditemukan");
	}
	if (user.appRole === $Enums.AppRole.OWNER) {
		fail(400, "Tidak dapat menonaktifkan Owner");
	}
	await db.$transaction(async (tx) => {
		await tx.user.update({
			where: { id: adminId },
			data: { isBanned: !isActive },
		});
		// PRD 5.A: account changes are part of the audit trail.
		await writeAuditTx(tx, ownerId, {
			action: "UPDATE",
			entity: "user",
			entityId: adminId,
			oldValues: { isBanned: user.isBanned },
			newValues: { isBanned: !isActive },
			reason: isActive ? "Owner mengaktifkan Admin" : "Owner menonaktifkan Admin",
		});
	});
	return { success: true as const };
}

/**
 * PRD 4.B: "hapus akses" revokes every session and hides the account, but the
 * row stays so the audit log and transaction history keep pointing at a user.
 */
export async function removeAdminAccess(ownerId: string, adminId: string) {
	if (ownerId === adminId) {
		fail(400, "Tidak dapat menghapus akses akun sendiri");
	}
	const user = await db.user.findUnique({ where: { id: adminId } });
	if (!user || user.ownerId !== ownerId) {
		fail(404, "Admin tidak ditemukan");
	}
	if (user.appRole === $Enums.AppRole.OWNER) {
		fail(400, "Tidak dapat menghapus akses Owner");
	}
	await db.$transaction(async (tx) => {
		await tx.session.deleteMany({ where: { userId: adminId } });
		await tx.user.update({
			where: { id: adminId },
			data: { isBanned: true, deletedAt: new Date() },
		});
		await writeAuditTx(tx, ownerId, {
			action: "DELETE",
			entity: "user",
			entityId: adminId,
			oldValues: { name: user.name, username: user.username },
			newValues: { accessRemoved: true },
			reason: "Owner menghapus akses Admin",
		});
	});
	return { success: true as const };
}

export async function listAuditLogs(userId: string, query: AuditLogQueryData) {
	return db.auditLog.findMany({
		where: { userId, ...(query.entity ? { entity: query.entity } : {}) },
		orderBy: { createdAt: "desc" },
		take: query.limit,
		include: { user: { select: { name: true, email: true } } },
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
		incomeCategories,
		expenseCategories,
		rentSettings,
		rentCharges,
		adjustments,
		employees,
		payrollPeriods,
		businessProfile,
	] = await Promise.all([
		db.balanceAccount.findMany({ where: { userId } }),
		db.balanceMovement.findMany({ where: { userId } }),
		db.income.findMany({ where: { userId } }),
		db.expense.findMany({ where: { userId } }),
		db.shiftRecap.findMany({ where: { userId } }),
		db.incomeCategory.findMany({ where: { userId } }),
		db.expenseCategory.findMany({ where: { userId } }),
		db.rentSetting.findMany({ where: { userId } }),
		db.rentCharge.findMany({ where: { userId } }),
		db.balanceAdjustment.findMany({ where: { userId } }),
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
		incomeCategories,
		expenseCategories,
		rentSettings,
		rentCharges,
		adjustments,
		employees,
		payrollPeriods,
	};
}

export async function createBackup(
	userId: string,
	kind: $Enums.BackupKind = $Enums.BackupKind.MANUAL,
) {
	const payload = await exportAllData(userId);
	const json = JSON.stringify(payload);
	const backup = await db.backup.create({
		data: { userId, kind, size: json.length, payload: payload as never },
		select: { id: true, kind: true, size: true, createdAt: true },
	});
	// PRD 5.E: a copy on separate storage, so a broken database does not take
	// the backups with it. shortcut: a failed disk write is reported, not fatal
	// (serverless filesystems are read-only), upgrade to object storage when a
	// durable off-site target is available.
	let filePath: string | null = null;
	try {
		const dir = process.env.BACKUP_DIR ?? ".backups";
		await mkdir(dir, { recursive: true });
		filePath = join(
			dir,
			`${backup.createdAt.toISOString().replace(/[:.]/g, "-")}-${kind.toLowerCase()}-${userId}.json`,
		);
		await writeFile(filePath, json, "utf8");
	} catch (error) {
		console.warn("Backup file copy failed:", error);
		filePath = null;
	}
	// PRD 5.A: the backup step itself is audited.
	await db.auditLog.create({
		data: {
			userId,
			action: "CREATE",
			entity: "backup",
			entityId: backup.id,
			newValues: { kind, size: json.length, filePath },
		},
	});
	return { ...backup, filePath };
}

export async function listBackups(userId: string) {
	return db.backup.findMany({
		where: { userId },
		orderBy: { createdAt: "desc" },
		select: { id: true, kind: true, size: true, createdAt: true },
	});
}

export async function getBackup(userId: string, id: string) {
	const backup = await db.backup.findFirst({ where: { id, userId } });
	if (!backup) fail(404, "Backup tidak ditemukan");
	return backup;
}

type BackupPayload = Awaited<ReturnType<typeof exportAllData>>;
type Row = Record<string, unknown>;

/** JSON has no Date type, so turn the stored ISO strings back into Dates. */
function withDates(rows: Row[], keys: string[]): Row[] {
	return rows.map((row) => {
		const out = { ...row };
		for (const key of keys) {
			const value = out[key];
			if (typeof value === "string") out[key] = new Date(value);
		}
		return out;
	});
}

const timestampKeys = ["createdAt", "updatedAt"];

export async function restoreBackup(userId: string, raw: unknown) {
	if (!raw || typeof raw !== "object" || !Array.isArray((raw as Row).balances)) {
		fail(400, "File backup tidak valid");
	}
	const payload = raw as BackupPayload;

	// PRD 5.F step 1: snapshot the current data before wiping anything.
	const safety = await createBackup(userId);

	await db.$transaction(async (tx) => {
		// Wipe the shop's data in child-first order, then recreate it from the file.
		const periods = await tx.payrollPeriod.findMany({
			where: { userId },
			select: { id: true },
		});
		const periodIds = periods.map((p) => p.id);
		await tx.payrollPayment.deleteMany({ where: { periodId: { in: periodIds } } });
		await tx.payrollItem.deleteMany({ where: { periodId: { in: periodIds } } });
		await tx.payrollPeriod.deleteMany({ where: { userId } });
		await tx.employee.deleteMany({ where: { userId } });
		await tx.rentCharge.deleteMany({ where: { userId } });
		await tx.rentSetting.deleteMany({ where: { userId } });
		await tx.balanceAdjustment.deleteMany({ where: { userId } });
		await tx.balanceMovement.deleteMany({ where: { userId } });
		await tx.income.deleteMany({ where: { userId } });
		await tx.expense.deleteMany({ where: { userId } });
		await tx.shiftRecap.deleteMany({ where: { userId } });
		await tx.incomeCategory.deleteMany({ where: { userId } });
		await tx.expenseCategory.deleteMany({ where: { userId } });
		await tx.balanceAccount.deleteMany({ where: { userId } });
		await tx.businessProfile.deleteMany({ where: { userId } });

		const rows = (value: unknown) => (Array.isArray(value) ? (value as Row[]) : []);
		const create = async (
			rowsToCreate: Row[],
			table: { createMany: (args: never) => Promise<unknown> },
			dateKeys: string[],
		) => {
			if (!rowsToCreate.length) return;
			await table.createMany({
				data: withDates(rowsToCreate, dateKeys),
			} as never);
		};

		await create(rows(payload.incomeCategories), tx.incomeCategory, timestampKeys);
		await create(rows(payload.expenseCategories), tx.expenseCategory, timestampKeys);
		await create(rows(payload.balances), tx.balanceAccount, timestampKeys);
		await create(rows(payload.shifts), tx.shiftRecap, ["date", ...timestampKeys]);
		await create(rows(payload.incomes), tx.income, ["date", ...timestampKeys]);
		await create(rows(payload.expenses), tx.expense, ["date", ...timestampKeys]);
		await create(rows(payload.rentSettings), tx.rentSetting, [
			"effectiveFrom",
			...timestampKeys,
		]);
		await create(rows(payload.rentCharges), tx.rentCharge, ["date", ...timestampKeys]);
		await create(rows(payload.movements), tx.balanceMovement, ["createdAt"]);
		await create(rows(payload.adjustments), tx.balanceAdjustment, ["createdAt"]);
		await create(rows(payload.employees), tx.employee, [
			"startDate",
			...timestampKeys,
		]);

		const periodsInFile = rows(payload.payrollPeriods);
		const periodsOnly = periodsInFile.map(({ items, payments, ...rest }) => rest);
		await create(periodsOnly, tx.payrollPeriod, [
			"startDate",
			"endDate",
			"paidAt",
			...timestampKeys,
		]);
		await create(
			periodsInFile.flatMap((period) => rows(period.items)),
			tx.payrollItem,
			timestampKeys,
		);
		await create(
			periodsInFile.flatMap((period) =>
				rows(period.payments).map((payment) => ({
					...payment,
					periodId: period.id,
				})),
			),
			tx.payrollPayment,
			["paidAt", ...timestampKeys],
		);

		if (payload.businessProfile) {
			const profile = withDates([payload.businessProfile as Row], timestampKeys)[0];
			await tx.businessProfile.create({ data: profile as never });
		}
	});

	await db.auditLog.create({
		data: {
			userId,
			action: "UPDATE",
			entity: "backup",
			entityId: safety.id,
			reason: "Restore data dari file backup",
			oldValues: { insuranceBackupId: safety.id },
		},
	});
	return { success: true as const, safetyBackupId: safety.id };
}

/** Daily snapshot for every shop; called from the rent cron route. */
export async function createAutoBackups(now = new Date()) {
	const dayStart = new Date(
		Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()),
	);
	const owners = await db.user.findMany({
		where: { appRole: $Enums.AppRole.OWNER },
		select: { id: true },
	});
	let created = 0;
	for (const owner of owners) {
		// PRD 5.E: one automatic backup a day. The cron runs hourly and backups
		// are kept without a time limit, so without this guard they pile up.
		const existing = await db.backup.findFirst({
			where: {
				userId: owner.id,
				kind: $Enums.BackupKind.AUTO,
				createdAt: { gte: dayStart },
			},
			select: { id: true },
		});
		if (existing) continue;
		await createBackup(owner.id, $Enums.BackupKind.AUTO);
		created += 1;
	}
	return { shops: owners.length, created };
}
