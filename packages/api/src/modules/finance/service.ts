import { db, Prisma } from "@repo/database";
import type {
	AdjustmentInputData,
	CategoryInputData,
	CategoryUpdateData,
	ExpenseInputData,
	IncomeInputData,
	MovementQueryData,
	ReportQueryData,
	RentSettingInputData,
	ShiftRecapInputData,
	TransactionDeleteData,
	TransactionUpdateData,
} from "@repo/validations/finance";
import { writeAuditTx } from "../../lib/audit";
import { fail } from "../../lib/http";
import { notify } from "../notifications/service";

type Tx = Prisma.TransactionClient;
type AccountType = "CASH" | "TRANSFER";

const MS_PER_DAY = 86_400_000;

/** Normalizes a date to UTC calendar day (business date convention). */
export function utcDay(input: Date = new Date()): Date {
	// shortcut: business dates stay UTC while the Owner's choice in
	// BusinessProfile.utcOffsetMinutes is only used for the shift reminder. Applying
	// it here means turning this async and updating every caller — do that when the
	// shop is not in UTC and reports land on the wrong day.
	return new Date(
		Date.UTC(input.getUTCFullYear(), input.getUTCMonth(), input.getUTCDate()),
	);
}

function addDays(date: Date, days: number): Date {
	return new Date(date.getTime() + days * MS_PER_DAY);
}

export async function ensureAccountTx(
	tx: Tx,
	userId: string,
	type: AccountType,
) {
	return tx.balanceAccount.upsert({
		where: { userId_type: { userId, type } },
		create: {
			userId,
			type,
			name: type === "CASH" ? "Cash" : "Transfer",
		},
		update: {},
	});
}

/**
 * Atomic balance change: the increment runs inside SQL under the row lock, so
 * two concurrent writers cannot overwrite each other (read-modify-write could).
 */
async function bumpBalanceTx(tx: Tx, accountId: string, delta: number) {
	const account = await tx.balanceAccount.update({
		where: { id: accountId },
		data: { balance: { increment: delta } },
	});
	return { before: account.balance - delta, after: account.balance };
}

/**
 * Rewrites balanceBefore/After for every movement of an account in recorded
 * order, so the ledger stays consistent after an edit or a delete.
 */
async function rebuildChainTx(tx: Tx, accountId: string) {
	const [account, rows] = await Promise.all([
		tx.balanceAccount.findUniqueOrThrow({ where: { id: accountId } }),
		tx.balanceMovement.findMany({
			where: { accountId },
			orderBy: [{ createdAt: "asc" }, { id: "asc" }],
		}),
	]);
	const net = rows.reduce((sum, row) => sum + row.amountIn - row.amountOut, 0);
	let running = account.balance - net;
	for (const row of rows) {
		const after = running + row.amountIn - row.amountOut;
		if (row.balanceBefore !== running || row.balanceAfter !== after) {
			await tx.balanceMovement.update({
				where: { id: row.id },
				data: { balanceBefore: running, balanceAfter: after },
			});
		}
		running = after;
	}
}

/** A category id from the client must be an active category of this shop. */
async function assertCategoryTx(
	tx: Tx,
	userId: string,
	kind: "income" | "expense",
	id?: string | null,
) {
	if (!id) return;
	const where = { id, userId, isActive: true };
	const found =
		kind === "income"
			? await tx.incomeCategory.findFirst({ where, select: { id: true } })
			: await tx.expenseCategory.findFirst({ where, select: { id: true } });
	if (!found) fail(400, "Kategori tidak valid");
}

export async function ensureAccounts(userId: string) {
	await db.$transaction([
		db.balanceAccount.upsert({
			where: { userId_type: { userId, type: "CASH" } },
			create: { userId, type: "CASH", name: "Cash" },
			update: {},
		}),
		db.balanceAccount.upsert({
			where: { userId_type: { userId, type: "TRANSFER" } },
			create: { userId, type: "TRANSFER", name: "Transfer" },
			update: {},
		}),
	]);
}

export async function getBalances(userId: string) {
	await ensureAccounts(userId);
	const accounts = await db.balanceAccount.findMany({
		where: { userId },
		orderBy: { type: "asc" },
	});
	return {
		cash: accounts.find((a) => a.type === "CASH")?.balance ?? 0,
		transfer: accounts.find((a) => a.type === "TRANSFER")?.balance ?? 0,
		accounts,
	};
}

export async function listMovements(
	userId: string,
	query: MovementQueryData,
	appRole: string,
	actorId: string,
) {
	const account = query.accountType
		? await db.balanceAccount.findUnique({
				where: { userId_type: { userId, type: query.accountType } },
			})
		: null;
	const range = {
		...(query.from ? { gte: utcDay(query.from) } : {}),
		...(query.to ? { lte: utcDay(query.to) } : {}),
	};
	// PRD 2.J: filter by category. Resolve the matching source rows first so the
	// filter applies inside the query (pagination must not skip matches).
	let categoryFilter = {};
	if (query.categoryId) {
		const [incomeIds, expenseIds] = await Promise.all([
			db.income
				.findMany({
					where: { userId, categoryId: query.categoryId },
					select: { id: true },
				})
				.then((rows) => rows.map((row) => row.id)),
			db.expense
				.findMany({
					where: { userId, categoryId: query.categoryId },
					select: { id: true },
				})
				.then((rows) => rows.map((row) => row.id)),
		]);
		categoryFilter = {
			OR: [
				{ referenceType: "income", referenceId: { in: incomeIds } },
				{ referenceType: "expense", referenceId: { in: expenseIds } },
			],
		};
	}
	const rows = await db.balanceMovement.findMany({
		where: {
			userId,
			...(account ? { accountId: account.id } : {}),
			...(query.from || query.to ? { createdAt: range } : {}),
			...categoryFilter,
		},
		orderBy: { createdAt: "desc" },
		skip: query.offset,
		take: query.limit,
		include: { account: { select: { id: true, name: true } } },
	});

	// Expose the source row's updatedAt so the client can send it back as an
	// optimistic lock when editing or deleting.
	const incomeIds = rows
		.filter((r) => r.referenceType === "income" && r.referenceId)
		.map((r) => r.referenceId as string);
	const expenseIds = rows
		.filter((r) => r.referenceType === "expense" && r.referenceId)
		.map((r) => r.referenceId as string);
	const [incomes, expenses] = await Promise.all([
		incomeIds.length
			? db.income.findMany({
					where: { id: { in: incomeIds } },
					select: {
						id: true,
						updatedAt: true,
						attachmentUrl: true,
						categoryId: true,
						createdById: true,
					},
				})
			: [],
		expenseIds.length
			? db.expense.findMany({
					where: { id: { in: expenseIds } },
					select: {
						id: true,
						updatedAt: true,
						attachmentUrl: true,
						categoryId: true,
						createdById: true,
					},
				})
			: [],
	]);
	const source = new Map<
		string,
		{
			updatedAt: Date;
			attachmentUrl: string | null;
			categoryId: string | null;
			createdById: string | null;
		}
	>();
	for (const row of incomes) {
		source.set(row.id, {
			updatedAt: row.updatedAt,
			attachmentUrl: row.attachmentUrl,
			categoryId: row.categoryId,
			createdById: row.createdById,
		});
	}
	for (const row of expenses) {
		source.set(row.id, {
			updatedAt: row.updatedAt,
			attachmentUrl: row.attachmentUrl,
			categoryId: row.categoryId,
			createdById: row.createdById,
		});
	}

	return rows.map((row) => {
		const s = row.referenceId ? source.get(row.referenceId) : undefined;
		const regular = row.type === "INCOME" || row.type === "EXPENSE";
		// Admins may only edit within the 24h window and only their own rows, so
		// the UI must not offer a button the API will reject.
		const withinWindow =
			appRole === "OWNER" || Date.now() - row.createdAt.getTime() <= EDIT_WINDOW_MS;
		const own = appRole === "OWNER" || s?.createdById === actorId;
		return {
			...row,
			updatedAt: s?.updatedAt ?? row.createdAt,
			attachmentUrl: s?.attachmentUrl ?? null,
			editable: regular && withinWindow && own,
		};
	});
}

export async function createIncome(
	userId: string,
	data: IncomeInputData,
	actorId = userId,
) {
	return db.$transaction(async (tx) => {
		await assertCategoryTx(tx, userId, "income", data.categoryId);
		const account = await ensureAccountTx(tx, userId, data.method);
		const { before, after } = await bumpBalanceTx(tx, account.id, data.amount);
		const income = await tx.income.create({
			data: {
				userId,
				type: "ADDITIONAL",
				date: utcDay(data.date),
				categoryId: data.categoryId,
				description: data.description,
				amount: data.amount,
				method: data.method,
				attachmentUrl: data.attachmentUrl,
				createdById: actorId,
			},
		});
		await tx.balanceMovement.create({
			data: {
				userId,
				accountId: account.id,
				type: "INCOME",
				description: data.description ?? "Pemasukan tambahan",
				amountIn: data.amount,
				amountOut: 0,
				balanceBefore: before,
				balanceAfter: after,
				referenceId: income.id,
				referenceType: "income",
			},
		});
		await writeAuditTx(tx, userId, {
			actorId,
			action: "CREATE",
			entity: "income",
			entityId: income.id,
			newValues: {
				amount: data.amount,
				method: data.method,
				description: data.description,
			},
		});
		return income;
	});
}

export async function createExpense(
	userId: string,
	data: ExpenseInputData,
	actorId = userId,
) {
	const result = await db.$transaction(async (tx) => {
		await assertCategoryTx(tx, userId, "expense", data.categoryId);
		const account = await ensureAccountTx(tx, userId, data.method);
		const { before, after } = await bumpBalanceTx(tx, account.id, -data.amount);
		const expense = await tx.expense.create({
			data: {
				userId,
				type: data.type,
				date: utcDay(data.date),
				shift:
					data.type === "SHIFT_PAGI"
						? "PAGI"
						: data.type === "SHIFT_MALAM"
							? "MALAM"
							: null,
				categoryId: data.categoryId,
				description: data.description,
				amount: data.amount,
				method: data.method,
				attachmentUrl: data.attachmentUrl,
				createdById: actorId,
			},
		});
		await tx.balanceMovement.create({
			data: {
				userId,
				accountId: account.id,
				type: "EXPENSE",
				description: data.description ?? "Pengeluaran",
				amountIn: 0,
				amountOut: data.amount,
				balanceBefore: before,
				balanceAfter: after,
				referenceId: expense.id,
				referenceType: "expense",
			},
		});
		await writeAuditTx(tx, userId, {
			actorId,
			action: "CREATE",
			entity: "expense",
			entityId: expense.id,
			newValues: {
				amount: data.amount,
				method: data.method,
				type: data.type,
				description: data.description,
			},
		});
		return { expense, balanceAfter: after, negative: after < 0 };
	});

	if (result.negative) {
		await notify(
			userId,
			"negativeBalance",
			"Saldo negatif",
			`Saldo ${data.method === "CASH" ? "Cash" : "Transfer"} menjadi negatif setelah pengeluaran.`,
		);
	}

	return result;
}

export async function createShiftRecap(
	userId: string,
	data: ShiftRecapInputData,
	actorId = userId,
) {
	const date = utcDay(data.date);
	const total = data.cashIncome + data.transferIncome;
	const orders = data.orders ?? [];
	return db.$transaction(async (tx) => {
		const existing = await tx.shiftRecap.findUnique({
			where: { userId_date_shift: { userId, date, shift: data.shift } },
		});
		// Orders can still be added to a shift that was already recapped; only a
		// duplicate recap with nothing new to save is rejected.
		if (existing && orders.length === 0) {
			fail(400, "Rekap shift untuk tanggal dan shift ini sudah ada");
		}
		let recap = existing;
		if (!existing) {
			recap = await tx.shiftRecap.create({
				data: {
					userId,
					date,
					shift: data.shift,
					cashIncome: data.cashIncome,
					transferIncome: data.transferIncome,
					totalIncome: total,
				},
			});
			if (data.cashIncome > 0) {
				await applyMovementTx(tx, userId, "CASH", {
					type: "INCOME",
					description: `Rekap shift ${data.shift}`,
					amountIn: data.cashIncome,
					referenceId: recap.id,
					referenceType: "shift_recap",
				});
			}
			if (data.transferIncome > 0) {
				await applyMovementTx(tx, userId, "TRANSFER", {
					type: "INCOME",
					description: `Rekap shift ${data.shift}`,
					amountIn: data.transferIncome,
					referenceId: recap.id,
					referenceType: "shift_recap",
				});
			}
			await writeAuditTx(tx, userId, {
				actorId,
				action: "CREATE",
				entity: "shift_recap",
				entityId: recap.id,
				newValues: { date: date.toISOString(), shift: data.shift, total },
			});
		}
		if (orders.length > 0) {
			await tx.order.createMany({
				data: orders.map((order) => ({
					userId,
					date,
					shift: data.shift,
					description: order.description,
					amount: order.amount,
					createdById: actorId,
				})),
			});
			await writeAuditTx(tx, userId, {
				actorId,
				action: "CREATE",
				entity: "order",
				newValues: {
					date: date.toISOString(),
					shift: data.shift,
					count: orders.length,
					total: orders.reduce((sum, order) => sum + order.amount, 0),
				},
			});
		}
		return {
			...recap!,
			recapCreated: !existing,
			ordersCreated: orders.length,
		};
	});
}

export type MovementDelta = {
	type: "INCOME" | "EXPENSE" | "RENT" | "SALARY" | "ADJUSTMENT";
	description: string;
	amountIn?: number;
	amountOut?: number;
	referenceId?: string;
	referenceType?: string;
};

export async function applyMovementTx(
	tx: Tx,
	userId: string,
	accountType: AccountType,
	delta: MovementDelta,
) {
	const account = await ensureAccountTx(tx, userId, accountType);
	const amountIn = delta.amountIn ?? 0;
	const amountOut = delta.amountOut ?? 0;
	const { before, after } = await bumpBalanceTx(
		tx,
		account.id,
		amountIn - amountOut,
	);
	await tx.balanceMovement.create({
		data: {
			userId,
			accountId: account.id,
			type: delta.type,
			description: delta.description,
			amountIn,
			amountOut,
			balanceBefore: before,
			balanceAfter: after,
			referenceId: delta.referenceId,
			referenceType: delta.referenceType,
		},
	});
	return { before, after };
}

export async function createAdjustment(
	userId: string,
	data: AdjustmentInputData,
) {
	return db.$transaction(async (tx) => {
		const { after, before } = await applyMovementTx(tx, userId, data.accountType, {
			type: "ADJUSTMENT",
			description: data.reason,
			amountIn: data.amount > 0 ? data.amount : 0,
			amountOut: data.amount < 0 ? Math.abs(data.amount) : 0,
		});
		const adjustment = await tx.balanceAdjustment.create({
			data: {
				userId,
				accountId: (
					await ensureAccountTx(tx, userId, data.accountType)
				).id,
				amount: data.amount,
				reason: data.reason,
			},
		});
		await writeAuditTx(tx, userId, {
			action: "ADJUST",
			entity: "balance_adjustment",
			entityId: adjustment.id,
			newValues: { amount: data.amount, accountType: data.accountType },
			reason: data.reason,
		});
		return { adjustment, balanceBefore: before, balanceAfter: after };
	});
}

export async function getRentSetting(userId: string) {
	return db.rentSetting.findFirst({
		where: { userId },
		orderBy: { effectiveFrom: "desc" },
	});
}

/**
 * PRD 2.E: a nominal/method change starts a new setting row from today, so a
 * catch-up for a missed past date still uses the rate that was valid then.
 * Toggling the automation on/off only updates the current row.
 */
export async function upsertRentSetting(
	userId: string,
	data: RentSettingInputData,
) {
	const existing = await getRentSetting(userId);
	const effectiveFrom = data.effectiveFrom ? utcDay(data.effectiveFrom) : utcDay();
	if (existing) {
		const changed =
			existing.amount !== data.amount || existing.method !== data.method;
		if (!changed) {
			const updated = await db.rentSetting.update({
				where: { id: existing.id },
				data: { isActive: data.isActive },
			});
			await db.auditLog.create({
				data: {
					userId,
					action: "UPDATE",
					entity: "rent_setting",
					entityId: existing.id,
					oldValues: { isActive: existing.isActive },
					newValues: { isActive: updated.isActive },
				},
			});
			return updated;
		}
		// A backdated change cannot rewrite charges already booked.
		const from =
			utcDay(existing.effectiveFrom) > effectiveFrom
				? utcDay(existing.effectiveFrom)
				: effectiveFrom;
		const created = await db.rentSetting.create({
			data: {
				userId,
				amount: data.amount,
				method: data.method,
				isActive: data.isActive,
				effectiveFrom: from,
			},
		});
		await db.auditLog.create({
			data: {
				userId,
				action: "UPDATE",
				entity: "rent_setting",
				entityId: created.id,
				oldValues: {
					amount: existing.amount,
					method: existing.method,
					effectiveFrom: existing.effectiveFrom.toISOString(),
				},
				newValues: {
					amount: created.amount,
					method: created.method,
					effectiveFrom: from.toISOString(),
				},
			},
		});
		return created;
	}
	const created = await db.rentSetting.create({
		data: {
			userId,
			amount: data.amount,
			method: data.method,
			isActive: data.isActive,
			effectiveFrom,
		},
	});
	await db.auditLog.create({
		data: {
			userId,
			action: "CREATE",
			entity: "rent_setting",
			entityId: created.id,
			newValues: {
				amount: created.amount,
				method: created.method,
				effectiveFrom: effectiveFrom.toISOString(),
			},
		},
	});
	return created;
}

async function applyRentCharge(
	setting: { id: string; userId: string; amount: number; method: AccountType },
	date: Date,
): Promise<boolean> {
	try {
		const after = await db.$transaction(async (tx) => {
			await tx.rentCharge.create({
				data: {
					userId: setting.userId,
					rentSettingId: setting.id,
					date,
					amount: setting.amount,
					method: setting.method,
				},
			});
			const movement = await applyMovementTx(tx, setting.userId, setting.method, {
				type: "RENT",
				description: `Sewa toko harian ${date.toISOString().slice(0, 10)}`,
				amountOut: setting.amount,
			});
			await tx.expense.create({
				data: {
					userId: setting.userId,
					type: "GENERAL",
					date,
					description: "Sewa toko otomatis",
					amount: setting.amount,
					method: setting.method,
				},
			});
			return movement.after;
		});

		if (after < 0) {
			await notify(
				setting.userId,
				"negativeBalance",
				"Saldo negatif",
				`Saldo ${setting.method === "CASH" ? "Cash" : "Transfer"} menjadi negatif setelah pencatatan sewa harian.`,
			);
		}
		return true;
	} catch (error) {
		// P2002 = unique ([userId, date]) hit → already charged, safe to skip.
		if (
			error instanceof Prisma.PrismaClientKnownRequestError &&
			error.code === "P2002"
		) {
			return false;
		}
		throw error;
	}
}

// Catch-up window cap: avoid unbounded backfill if effectiveFrom is very old.
const MAX_CATCHUP_DAYS = 366;

/** PRD 2.I: receipts are dropped after one year; the transaction rows stay. */
export async function pruneOldAttachments(now = new Date()) {
	const cutoff = new Date(now);
	cutoff.setFullYear(cutoff.getFullYear() - 1);
	const result = await db.expense.updateMany({
		where: { attachmentUrl: { not: null }, createdAt: { lt: cutoff } },
		data: { attachmentUrl: null },
	});
	const incomes = await db.income.updateMany({
		where: { attachmentUrl: { not: null }, createdAt: { lt: cutoff } },
		data: { attachmentUrl: null },
	});
	return result.count + incomes.count;
}

export async function syncRentCharges(targetDate?: Date) {
	const target = utcDay(targetDate);
	const settings = await db.rentSetting.findMany({
		orderBy: { effectiveFrom: "asc" },
	});

	// PRD 2.E: a shop can have several settings over time; each missed date uses
	// the setting that was in effect that day. Automation is on when the newest
	// row is active.
	const byUser = new Map<string, typeof settings>();
	for (const setting of settings) {
		const list = byUser.get(setting.userId) ?? [];
		list.push(setting);
		byUser.set(setting.userId, list);
	}

	const results: Array<{ userId: string; created: number }> = [];

	for (const [userId, userSettings] of byUser) {
		const latest = userSettings[userSettings.length - 1];
		if (!latest.isActive) continue;
		const from = utcDay(userSettings[0].effectiveFrom);
		const earliest = addDays(target, -(MAX_CATCHUP_DAYS - 1));
		const last = await db.rentCharge.findFirst({
			where: { userId },
			orderBy: { date: "desc" },
		});

		let cursor = last
			? addDays(utcDay(last.date), 1)
			: from > earliest
				? from
				: earliest;
		if (cursor < from) cursor = from;

		let created = 0;
		while (cursor <= target) {
			const setting = [...userSettings]
				.reverse()
				.find((item) => utcDay(item.effectiveFrom) <= cursor);
			if (setting) {
				try {
					const ok = await applyRentCharge(setting, cursor);
					if (ok) created += 1;
				} catch (error) {
					// Keep the other days/shops going, but tell the Owner it failed.
					await notify(
						userId,
						"rentFailed",
						"Sewa otomatis gagal",
						`Sewa ${cursor.toISOString().slice(0, 10)} gagal dicatat: ${
							error instanceof Error ? error.message : "kesalahan tak dikenal"
						}`,
					);
				}
			}
			cursor = addDays(cursor, 1);
		}
		if (created > 0) {
			await notify(
				userId,
				"rentSuccess",
				"Sewa otomatis tercatat",
				`${created} hari sewa toko berhasil dicatat otomatis.`,
			);
		}
		results.push({ userId, created });
	}

	return { processed: results.length, results };
}

async function nextCategorySortOrder(userId: string, kind: "income" | "expense") {
	const last =
		kind === "income"
			? await db.incomeCategory.findFirst({
					where: { userId },
					orderBy: { sortOrder: "desc" },
					select: { sortOrder: true },
				})
			: await db.expenseCategory.findFirst({
					where: { userId },
					orderBy: { sortOrder: "desc" },
					select: { sortOrder: true },
				});
	return (last?.sortOrder ?? 0) + 1;
}

export async function createCategory(userId: string, data: CategoryInputData) {
	return db.$transaction(async (tx) => {
		// New categories go to the end of the list the Owner arranged.
		const sortOrder = data.sortOrder ?? (await nextCategorySortOrder(userId, data.kind));
		const created =
			data.kind === "income"
				? await tx.incomeCategory.create({
						data: { userId, name: data.name, sortOrder },
					})
				: await tx.expenseCategory.create({
						data: { userId, name: data.name, sortOrder },
					});
		await writeAuditTx(tx, userId, {
			action: "CREATE",
			entity: "category",
			entityId: created.id,
			newValues: { kind: data.kind, name: created.name, sortOrder },
		});
		return created;
	});
}

export async function updateCategory(
	userId: string,
	id: string,
	data: CategoryUpdateData,
) {
	const changes = {
		...(data.name !== undefined ? { name: data.name } : {}),
		...(data.sortOrder !== undefined ? { sortOrder: data.sortOrder } : {}),
		...(data.isActive !== undefined ? { isActive: data.isActive } : {}),
	};
	return db.$transaction(async (tx) => {
		const found =
			data.kind === "income"
				? await tx.incomeCategory.findFirst({ where: { id, userId } })
				: await tx.expenseCategory.findFirst({ where: { id, userId } });
		if (!found) fail(404, "Kategori tidak ditemukan");
		const updated =
			data.kind === "income"
				? await tx.incomeCategory.update({ where: { id }, data: changes })
				: await tx.expenseCategory.update({ where: { id }, data: changes });
		await writeAuditTx(tx, userId, {
			action: "UPDATE",
			entity: "category",
			entityId: id,
			oldValues: {
				kind: data.kind,
				name: found.name,
				sortOrder: found.sortOrder,
				isActive: found.isActive,
			},
			newValues: {
				kind: data.kind,
				name: updated.name,
				sortOrder: updated.sortOrder,
				isActive: updated.isActive,
			},
		});
		return updated;
	});
}

export async function listCategories(userId: string) {
	// Older rows all share sortOrder 0, so createdAt keeps the list stable.
	const order = [{ sortOrder: "asc" as const }, { createdAt: "asc" as const }];
	const [income, expense] = await Promise.all([
		db.incomeCategory.findMany({ where: { userId }, orderBy: order }),
		db.expenseCategory.findMany({ where: { userId }, orderBy: order }),
	]);
	return { income, expense };
}

/**
 * PRD 1.B: Admin may only report up to a month; 6-month and yearly reports are
 * Owner-only. Enforced on the server, not just by hiding the buttons.
 */
export function assertReportRange(appRole: string, range: ReportQueryData) {
	if (appRole === "OWNER") return;
	const days =
		(utcDay(range.to).getTime() - utcDay(range.from).getTime()) / MS_PER_DAY;
	if (days > 31) {
		fail(403, "Rentang laporan lebih dari 31 hari hanya untuk Owner");
	}
}

/**
 * Period report built from the business-date columns (`income.date`,
 * `expense.date`, `shift_recap.date`, `rent_charge.date`), not from
 * `createdAt`, so back-dated entries land on the day they belong to.
 */
export async function getReport(userId: string, range: ReportQueryData) {
	const from = utcDay(range.from);
	const to = utcDay(range.to);
	if (from > to) fail(400, "Tanggal awal harus sebelum tanggal akhir");
	const span = { gte: from, lte: to };

	const [
		recaps,
		incomes,
		expenses,
		rentCharges,
		payrolls,
		categories,
		orders,
		losses,
	] = await Promise.all([
		db.shiftRecap.findMany({
			where: { userId, date: span },
			select: { date: true, shift: true, cashIncome: true, transferIncome: true },
		}),
		db.income.findMany({
			where: { userId, date: span, deletedAt: null },
			select: { date: true, amount: true, method: true, shift: true },
		}),
		db.expense.findMany({
			where: { userId, date: span, deletedAt: null },
			select: { date: true, amount: true, method: true, categoryId: true },
		}),
		db.rentCharge.findMany({
			where: { userId, date: span },
			select: { amount: true },
		}),
		db.payrollPeriod.findMany({
			where: { userId, status: "PAID", paidAt: span },
			select: { totalNet: true },
		}),
		db.expenseCategory.findMany({
			where: { userId },
			select: { id: true, name: true },
		}),
		db.order.findMany({
			where: { userId, date: span },
			select: { status: true, amount: true },
		}),
		db.loss.findMany({
			where: { userId, date: span },
			orderBy: [{ date: "desc" }, { createdAt: "desc" }],
			select: { id: true, date: true, description: true, amount: true, source: true },
		}),
	]);

	const dayKey = (date: Date) => date.toISOString().slice(0, 10);
	const daily = new Map<string, { income: number; expense: number }>();
	const add = (date: Date, field: "income" | "expense", amount: number) => {
		const key = dayKey(date);
		const row = daily.get(key) ?? { income: 0, expense: 0 };
		row[field] += amount;
		daily.set(key, row);
	};

	let totalIncome = 0;
	let totalExpense = 0;
	const shift = { pagi: 0, malam: 0 };
	const method = { cashIn: 0, cashOut: 0, transferIn: 0, transferOut: 0 };
	const byCategory = new Map<string, number>();
	const categoryName = new Map(categories.map((c) => [c.id, c.name]));

	for (const recap of recaps) {
		const total = recap.cashIncome + recap.transferIncome;
		totalIncome += total;
		if (recap.shift === "PAGI") shift.pagi += total;
		else shift.malam += total;
		method.cashIn += recap.cashIncome;
		method.transferIn += recap.transferIncome;
		add(recap.date, "income", total);
	}
	for (const income of incomes) {
		totalIncome += income.amount;
		if (income.method === "CASH") method.cashIn += income.amount;
		else method.transferIn += income.amount;
		// Paid customer orders carry the shift that worked them.
		if (income.shift === "PAGI") shift.pagi += income.amount;
		else if (income.shift === "MALAM") shift.malam += income.amount;
		add(income.date, "income", income.amount);
	}
	for (const expense of expenses) {
		totalExpense += expense.amount;
		if (expense.method === "CASH") method.cashOut += expense.amount;
		else method.transferOut += expense.amount;
		const name = expense.categoryId
			? (categoryName.get(expense.categoryId) ?? "Lainnya")
			: "Tanpa kategori";
		byCategory.set(name, (byCategory.get(name) ?? 0) + expense.amount);
		add(expense.date, "expense", expense.amount);
	}

	const pendingOrders = orders.filter((row) => row.status === "PENDING");
	const cancelledOrders = orders.filter((row) => row.status === "CANCELLED");
	const sum = (rows: Array<{ amount: number }>) =>
		rows.reduce((acc, row) => acc + row.amount, 0);

	return {
		from: dayKey(from),
		to: dayKey(to),
		totalIncome,
		totalExpense,
		net: totalIncome - totalExpense,
		shift,
		method,
		rent: rentCharges.reduce((acc, row) => acc + row.amount, 0),
		payroll: payrolls.reduce((acc, row) => acc + row.totalNet, 0),
		orders: {
			pendingCount: pendingOrders.length,
			pendingAmount: sum(pendingOrders),
			cancelledCount: cancelledOrders.length,
			cancelledAmount: sum(cancelledOrders),
		},
		loss: {
			total: sum(losses),
			auto: sum(losses.filter((row) => row.source === "ORDER")),
			manual: sum(losses.filter((row) => row.source === "MANUAL")),
			rows: losses.map((row) => ({
				id: row.id,
				date: dayKey(row.date),
				description: row.description,
				amount: row.amount,
				source: row.source,
			})),
		},
		categories: [...byCategory.entries()]
			.map(([name, amount]) => ({ name, amount }))
			.sort((a, b) => b.amount - a.amount),
		daily: [...daily.entries()]
			.sort(([a], [b]) => a.localeCompare(b))
			.map(([date, row]) => ({
				date,
				income: row.income,
				expense: row.expense,
				net: row.income - row.expense,
			})),
	};
}

const EDIT_WINDOW_MS = 24 * 60 * 60 * 1000;

type EditableMovement = {
	id: string;
	userId: string;
	accountId: string;
	type: string;
	description: string;
	amountIn: number;
	amountOut: number;
	createdAt: Date;
	referenceId: string | null;
	referenceType: string | null;
};

async function findEditableMovement(userId: string, id: string) {
	const movement = await db.balanceMovement.findFirst({
		where: { id, userId },
	});
	if (!movement) fail(404, "Transaksi tidak ditemukan");
	if (movement.type === "RENT") {
		fail(400, "Catatan sewa otomatis tidak dapat diubah atau dihapus");
	}
	if (movement.type === "SALARY") {
		fail(400, "Transaksi penggajian tidak dapat diubah atau dihapus");
	}
	// The report reads the recap row itself, so editing only the ledger side
	// would make balances and reports disagree.
	if (movement.referenceType === "shift_recap") {
		fail(400, "Rekap shift tidak dapat diubah atau dihapus dari mutasi");
	}
	// Income/Expense rows carry updatedAt, so use it as the optimistic lock.
	const source =
		movement.referenceType === "income" && movement.referenceId
			? await db.income.findUnique({ where: { id: movement.referenceId } })
			: movement.referenceType === "expense" && movement.referenceId
				? await db.expense.findUnique({ where: { id: movement.referenceId } })
				: null;
	return {
		movement: movement as EditableMovement,
		source,
		lastModified: source?.updatedAt ?? movement.createdAt,
	};
}

/**
 * Compare-and-swap on the source row's updatedAt, inside the transaction, so
 * two concurrent edits cannot both pass the optimistic lock.
 */
async function lockSourceTx(
	tx: Tx,
	movement: EditableMovement,
	expectedUpdatedAt?: string,
) {
	if (!movement.referenceId) return;
	const where = {
		id: movement.referenceId,
		deletedAt: null,
		...(expectedUpdatedAt ? { updatedAt: new Date(expectedUpdatedAt) } : {}),
	};
	const data = { updatedAt: new Date() };
	const { count } =
		movement.referenceType === "income"
			? await tx.income.updateMany({ where, data })
			: movement.referenceType === "expense"
				? await tx.expense.updateMany({ where, data })
				: { count: 1 };
	if (count !== 1) fail(409, "Data sudah berubah. Muat ulang data terbaru.");
}

function assertCanModify(
	movement: EditableMovement,
	appRole: string,
	action: "edit" | "delete",
	lastModified: Date,
	createdById: string | null,
	actorId: string,
	expectedUpdatedAt?: string,
) {
	if (appRole !== "OWNER") {
		if (action === "delete") {
			fail(403, "Admin tidak dapat menghapus transaksi");
		}
		// PRD 2.G: an Admin only edits its own transactions, not another Admin's.
		// Rows from before this rule have no creator, so they stay Owner-only.
		if (!createdById || createdById !== actorId) {
			fail(403, "Admin hanya dapat mengubah transaksi miliknya sendiri");
		}
		if (Date.now() - movement.createdAt.getTime() > EDIT_WINDOW_MS) {
			fail(
				403,
				"Batas waktu edit 24 jam sudah lewat. Minta Owner melakukan koreksi.",
			);
		}
	}
	if (expectedUpdatedAt && lastModified.toISOString() !== expectedUpdatedAt) {
		fail(409, "Data sudah berubah. Muat ulang data terbaru.");
	}
}

export async function updateTransaction(
	userId: string,
	appRole: string,
	actorId: string,
	id: string,
	data: TransactionUpdateData,
) {
	const { movement, source, lastModified } = await findEditableMovement(userId, id);
	assertCanModify(
		movement,
		appRole,
		"edit",
		lastModified,
		source?.createdById ?? null,
		actorId,
		data.expectedUpdatedAt,
	);

	const result = await db.$transaction(async (tx) => {
		await lockSourceTx(tx, movement, data.expectedUpdatedAt);
		if (movement.referenceType === "income" || movement.referenceType === "expense") {
			await assertCategoryTx(tx, userId, movement.referenceType, data.categoryId);
		}
		// Reverse the original movement, then apply the edited one.
		const originalAccount = await tx.balanceAccount.findUniqueOrThrow({
			where: { id: movement.accountId },
		});
		await bumpBalanceTx(tx, originalAccount.id, movement.amountOut - movement.amountIn);

		const amountIn = movement.type === "INCOME" ? (data.amount ?? movement.amountIn) : 0;
		const amountOut =
			movement.type === "INCOME" ? 0 : (data.amount ?? movement.amountOut);
		const method = data.method ?? (originalAccount.type as AccountType);
		const account = await ensureAccountTx(tx, userId, method);
		const { before, after } = await bumpBalanceTx(tx, account.id, amountIn - amountOut);

		await tx.balanceMovement.update({
			where: { id: movement.id },
			data: {
				accountId: account.id,
				amountIn,
				amountOut,
				balanceBefore: before,
				balanceAfter: after,
				description: data.description ?? movement.description,
			},
		});

		if (movement.referenceType === "income" && movement.referenceId) {
			await tx.income.update({
				where: { id: movement.referenceId },
				data: {
					date: data.date ? utcDay(data.date) : undefined,
					categoryId: data.categoryId,
					description: data.description,
					amount: amountIn,
					method,
					attachmentUrl: data.attachmentUrl,
				},
			});
		}
		if (movement.referenceType === "expense" && movement.referenceId) {
			await tx.expense.update({
				where: { id: movement.referenceId },
				data: {
					date: data.date ? utcDay(data.date) : undefined,
					type: data.type,
					shift:
						data.type === "SHIFT_PAGI"
							? "PAGI"
							: data.type === "SHIFT_MALAM"
								? "MALAM"
								: data.type
									? null
									: undefined,
					categoryId: data.categoryId,
					description: data.description,
					amount: amountOut,
					method,
					attachmentUrl: data.attachmentUrl,
				},
			});
		}

		await rebuildChainTx(tx, originalAccount.id);
		if (account.id !== originalAccount.id) await rebuildChainTx(tx, account.id);

		await writeAuditTx(tx, userId, {
			actorId,
			action: "UPDATE",
			entity: movement.referenceType ?? "balance_movement",
			entityId: movement.referenceId ?? movement.id,
			oldValues: {
				amountIn: movement.amountIn,
				amountOut: movement.amountOut,
				accountId: movement.accountId,
			},
			newValues: { amountIn, amountOut, accountId: account.id, method },
			reason: data.reason,
		});

		return { balanceAfter: after, negative: after < 0, updatedAt: new Date() };
	});

	if (actorId !== userId) {
		await notify(
			userId,
			"transactionCorrection",
			"Transaksi dikoreksi",
			`Admin mengubah transaksi ${movement.type ?? "saldo"}. ${data.reason}`,
		);
	}

	return result;
}

export async function deleteTransaction(
	userId: string,
	appRole: string,
	actorId: string,
	id: string,
	data: TransactionDeleteData,
) {
	const { movement, source, lastModified } = await findEditableMovement(userId, id);
	assertCanModify(
		movement,
		appRole,
		"delete",
		lastModified,
		source?.createdById ?? null,
		actorId,
		data.expectedUpdatedAt,
	);

	const result = await db.$transaction(async (tx) => {
		await lockSourceTx(tx, movement, data.expectedUpdatedAt);
		const { after } = await bumpBalanceTx(
			tx,
			movement.accountId,
			movement.amountOut - movement.amountIn,
		);

		// PRD 6.3: soft delete — the row stays for history, the ledger entry goes
		// so the amount leaves balances and reports.
		if (movement.referenceType === "income" && movement.referenceId) {
			await tx.income.update({
				where: { id: movement.referenceId },
				data: { deletedAt: new Date() },
			});
		}
		if (movement.referenceType === "expense" && movement.referenceId) {
			await tx.expense.update({
				where: { id: movement.referenceId },
				data: { deletedAt: new Date() },
			});
		}
		await tx.balanceMovement.delete({ where: { id: movement.id } });
		await rebuildChainTx(tx, movement.accountId);

		await writeAuditTx(tx, userId, {
			actorId,
			action: "DELETE",
			entity: movement.referenceType ?? "balance_movement",
			entityId: movement.referenceId ?? movement.id,
			oldValues: source
				? {
						amount: source.amount,
						description: source.description,
						date: source.date.toISOString(),
					}
				: { amountIn: movement.amountIn, amountOut: movement.amountOut },
			reason: data.reason,
		});

		return { balanceAfter: after };
	});

	if (actorId !== userId) {
		await notify(
			userId,
			"transactionCorrection",
			"Transaksi dihapus",
			`Admin menghapus transaksi ${movement.referenceType ?? "saldo"}. ${data.reason}`,
		);
	}

	return result;
}

