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
	// shortcut: tanggal bisnis memakai UTC; zona waktu per Owner (PRD 2.E) belum
	// diterapkan — pasang offset dari profil Owner kalau toko tidak di zona UTC.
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
) {
	const account = query.accountType
		? await db.balanceAccount.findUnique({
				where: { userId_type: { userId, type: query.accountType } },
			})
		: null;
	const rows = await db.balanceMovement.findMany({
		where: { userId, ...(account ? { accountId: account.id } : {}) },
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
					select: { id: true, updatedAt: true },
				})
			: [],
		expenseIds.length
			? db.expense.findMany({
					where: { id: { in: expenseIds } },
					select: { id: true, updatedAt: true, attachmentUrl: true },
				})
			: [],
	]);
	const source = new Map<
		string,
		{ updatedAt: Date; attachmentUrl: string | null }
	>();
	for (const row of incomes) {
		source.set(row.id, { updatedAt: row.updatedAt, attachmentUrl: null });
	}
	for (const row of expenses) {
		source.set(row.id, {
			updatedAt: row.updatedAt,
			attachmentUrl: row.attachmentUrl,
		});
	}

	return rows.map((row) => {
		const s = row.referenceId ? source.get(row.referenceId) : undefined;
		const regular = row.type === "INCOME" || row.type === "EXPENSE";
		// Admins may only edit within the 24h window, so the UI must not offer a
		// button the API will reject.
		const withinWindow =
			appRole === "OWNER" || Date.now() - row.createdAt.getTime() <= EDIT_WINDOW_MS;
		return {
			...row,
			updatedAt: s?.updatedAt ?? row.createdAt,
			attachmentUrl: s?.attachmentUrl ?? null,
			editable: regular && withinWindow,
		};
	});
}

export async function createIncome(userId: string, data: IncomeInputData) {
	return db.$transaction(async (tx) => {
		const account = await ensureAccountTx(tx, userId, data.method);
		const before = account.balance;
		const after = before + data.amount;
		await tx.balanceAccount.update({
			where: { id: account.id },
			data: { balance: after },
		});
		const income = await tx.income.create({
			data: {
				userId,
				type: "ADDITIONAL",
				date: utcDay(data.date),
				categoryId: data.categoryId,
				description: data.description,
				amount: data.amount,
				method: data.method,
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

export async function createExpense(userId: string, data: ExpenseInputData) {
	const result = await db.$transaction(async (tx) => {
		const account = await ensureAccountTx(tx, userId, data.method);
		const before = account.balance;
		const after = before - data.amount;
		await tx.balanceAccount.update({
			where: { id: account.id },
			data: { balance: after },
		});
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

export async function createShiftRecap(userId: string, data: ShiftRecapInputData) {
	const date = utcDay(data.date);
	const total = data.cashIncome + data.transferIncome;
	return db.$transaction(async (tx) => {
		const existing = await tx.shiftRecap.findUnique({
			where: { userId_date_shift: { userId, date, shift: data.shift } },
		});
		if (existing) {
			fail(400, "Rekap shift untuk tanggal dan shift ini sudah ada");
		}
		const recap = await tx.shiftRecap.create({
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
		return recap;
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
	const before = account.balance;
	const after = before + amountIn - amountOut;
	await tx.balanceAccount.update({
		where: { id: account.id },
		data: { balance: after },
	});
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
			return db.rentSetting.update({
				where: { id: existing.id },
				data: { isActive: data.isActive },
			});
		}
		// A backdated change cannot rewrite charges already booked.
		const from =
			utcDay(existing.effectiveFrom) > effectiveFrom
				? utcDay(existing.effectiveFrom)
				: effectiveFrom;
		return db.rentSetting.create({
			data: {
				userId,
				amount: data.amount,
				method: data.method,
				isActive: data.isActive,
				effectiveFrom: from,
			},
		});
	}
	return db.rentSetting.create({
		data: {
			userId,
			amount: data.amount,
			method: data.method,
			isActive: data.isActive,
			effectiveFrom,
		},
	});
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
	return result.count;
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

export async function createCategory(userId: string, data: CategoryInputData) {
	if (data.kind === "income") {
		return db.incomeCategory.create({
			data: { userId, name: data.name, sortOrder: data.sortOrder },
		});
	}
	return db.expenseCategory.create({
		data: { userId, name: data.name, sortOrder: data.sortOrder },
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
	if (data.kind === "income") {
		const found = await db.incomeCategory.findFirst({ where: { id, userId } });
		if (!found) fail(404, "Kategori tidak ditemukan");
		return db.incomeCategory.update({ where: { id }, data: changes });
	}
	const found = await db.expenseCategory.findFirst({ where: { id, userId } });
	if (!found) fail(404, "Kategori tidak ditemukan");
	return db.expenseCategory.update({ where: { id }, data: changes });
}

export async function listCategories(userId: string) {
	const [income, expense] = await Promise.all([
		db.incomeCategory.findMany({ where: { userId }, orderBy: { sortOrder: "asc" } }),
		db.expenseCategory.findMany({ where: { userId }, orderBy: { sortOrder: "asc" } }),
	]);
	return { income, expense };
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

	const [recaps, incomes, expenses, rentCharges, payrolls, categories] =
		await Promise.all([
			db.shiftRecap.findMany({
				where: { userId, date: span },
				select: { date: true, shift: true, cashIncome: true, transferIncome: true },
			}),
			db.income.findMany({
				where: { userId, date: span },
				select: { date: true, amount: true, method: true },
			}),
			db.expense.findMany({
				where: { userId, date: span },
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

function assertCanModify(
	movement: EditableMovement,
	appRole: string,
	action: "edit" | "delete",
	lastModified: Date,
	expectedUpdatedAt?: string,
) {
	if (appRole !== "OWNER") {
		if (action === "delete") {
			fail(403, "Admin tidak dapat menghapus transaksi");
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
		data.expectedUpdatedAt,
	);

	const result = await db.$transaction(async (tx) => {
		// Reverse the original movement, then apply the edited one.
		const originalAccount = await tx.balanceAccount.findUniqueOrThrow({
			where: { id: movement.accountId },
		});
		const reverted =
			originalAccount.balance - movement.amountIn + movement.amountOut;
		await tx.balanceAccount.update({
			where: { id: originalAccount.id },
			data: { balance: reverted },
		});

		const amountIn = movement.type === "INCOME" ? (data.amount ?? movement.amountIn) : 0;
		const amountOut =
			movement.type === "INCOME" ? 0 : (data.amount ?? movement.amountOut);
		const method = data.method ?? (originalAccount.type as AccountType);
		const account = await ensureAccountTx(tx, userId, method);
		const before = account.balance;
		const after = before + amountIn - amountOut;
		await tx.balanceAccount.update({
			where: { id: account.id },
			data: { balance: after },
		});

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

		await writeAuditTx(tx, userId, {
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
		data.expectedUpdatedAt,
	);

	const result = await db.$transaction(async (tx) => {
		const account = await tx.balanceAccount.findUniqueOrThrow({
			where: { id: movement.accountId },
		});
		const after = account.balance - movement.amountIn + movement.amountOut;
		await tx.balanceAccount.update({
			where: { id: account.id },
			data: { balance: after },
		});

		// Keep the footprint: delete the source row, drop the movement, log the reason.
		if (movement.referenceType === "income" && movement.referenceId) {
			await tx.income.delete({ where: { id: movement.referenceId } });
		}
		if (movement.referenceType === "expense" && movement.referenceId) {
			await tx.expense.delete({ where: { id: movement.referenceId } });
		}
		await tx.balanceMovement.delete({ where: { id: movement.id } });

		await writeAuditTx(tx, userId, {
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

