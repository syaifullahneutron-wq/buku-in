import { mkdir, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { db } from "./index";

/**
 * Reset data transaksi satu toko untuk demo ulang.
 *
 * Yang dihapus: saldo (dikembalikan ke 0), pemasukan, pengeluaran, mutasi,
 * penyesuaian, rekap shift, pesanan, rugi, sewa harian, payroll, absensi,
 * notifikasi, dan audit log.
 *
 * Yang dipertahankan: akun Owner/Admin, sesi login, profil usaha, kategori,
 * karyawan, aturan payroll, pengaturan sewa (tanggal mulai dimajukan ke hari
 * ini agar cron tidak menagih sewa mundur), preferensi notifikasi, dan backup.
 */

const args = process.argv.slice(2);

function flag(name: string) {
	return args.includes(name);
}

function option(name: string) {
	const index = args.indexOf(name);
	if (index >= 0) return args[index + 1];
	const prefixed = args.find((arg) => arg.startsWith(`${name}=`));
	return prefixed?.slice(name.length + 1);
}

function printHelp() {
	console.log(`Pemakaian:
  pnpm --filter @repo/database db:reset-demo -- --email owner@example.com [--yes]

Tanpa --yes, skrip hanya menampilkan jumlah data yang akan dihapus (dry run).
Backup JSON lengkap selalu dibuat sebelum data dihapus.`);
}

function utcDay(input: Date = new Date()) {
	return new Date(
		Date.UTC(input.getUTCFullYear(), input.getUTCMonth(), input.getUTCDate()),
	);
}

async function buildBackup(ownerId: string) {
	const [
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
		orders,
		losses,
		attendanceImports,
		attendanceNameMappings,
		payrollRule,
		notificationPreference,
		notifications,
		auditLogs,
	] = await Promise.all([
		db.businessProfile.findUnique({ where: { userId: ownerId } }),
		db.balanceAccount.findMany({ where: { userId: ownerId } }),
		db.balanceMovement.findMany({ where: { userId: ownerId } }),
		db.income.findMany({ where: { userId: ownerId } }),
		db.expense.findMany({ where: { userId: ownerId } }),
		db.shiftRecap.findMany({ where: { userId: ownerId } }),
		db.incomeCategory.findMany({ where: { userId: ownerId } }),
		db.expenseCategory.findMany({ where: { userId: ownerId } }),
		db.rentSetting.findMany({ where: { userId: ownerId } }),
		db.rentCharge.findMany({ where: { userId: ownerId } }),
		db.balanceAdjustment.findMany({ where: { userId: ownerId } }),
		db.employee.findMany({ where: { userId: ownerId } }),
		db.payrollPeriod.findMany({
			where: { userId: ownerId },
			include: { items: true, payments: true },
		}),
		db.order.findMany({ where: { userId: ownerId } }),
		db.loss.findMany({ where: { userId: ownerId } }),
		db.attendanceImport.findMany({
			where: { userId: ownerId },
			select: {
				id: true,
				userId: true,
				fileName: true,
				fileUrl: true,
				uploadedById: true,
				periodStart: true,
				periodEnd: true,
				uploadedAt: true,
				records: true,
			},
		}),
		db.attendanceNameMapping.findMany({ where: { userId: ownerId } }),
		db.payrollRule.findUnique({ where: { userId: ownerId } }),
		db.notificationPreference.findUnique({ where: { userId: ownerId } }),
		db.notification.findMany({ where: { userId: ownerId } }),
		db.auditLog.findMany({ where: { userId: ownerId } }),
	]);

	return {
		exportedAt: new Date().toISOString(),
		ownerId,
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
		orders,
		losses,
		attendanceImports,
		attendanceNameMappings,
		payrollRule,
		notificationPreference,
		notifications,
		auditLogs,
	};
}

async function main() {
	if (flag("--help") || flag("-h")) {
		printHelp();
		return;
	}

	const email = option("--email") ?? args.find((arg) => !arg.startsWith("-"));
	if (!email) {
		printHelp();
		throw new Error("--email wajib diisi");
	}

	const owner = await db.user.findFirst({
		where: { email: { equals: email, mode: "insensitive" } },
	});
	if (!owner) throw new Error(`Akun dengan email ${email} tidak ditemukan`);
	if (owner.appRole !== "OWNER") {
		throw new Error(
			`Akun ${owner.email} bukan OWNER (appRole=${owner.appRole}); pakai email akun Owner`,
		);
	}
	const ownerId = owner.id;

	const accounts = await db.balanceAccount.findMany({
		where: { userId: ownerId },
		orderBy: { type: "asc" },
		select: { type: true, name: true, balance: true },
	});
	const latestRent = await db.rentSetting.findFirst({
		where: { userId: ownerId },
		orderBy: { effectiveFrom: "desc" },
		select: { isActive: true, amount: true, method: true },
	});

	const counts = {
		loss: await db.loss.count({ where: { userId: ownerId } }),
		order: await db.order.count({ where: { userId: ownerId } }),
		income: await db.income.count({ where: { userId: ownerId } }),
		expense: await db.expense.count({ where: { userId: ownerId } }),
		shiftRecap: await db.shiftRecap.count({ where: { userId: ownerId } }),
		balanceMovement: await db.balanceMovement.count({
			where: { userId: ownerId },
		}),
		balanceAdjustment: await db.balanceAdjustment.count({
			where: { userId: ownerId },
		}),
		rentCharge: await db.rentCharge.count({ where: { userId: ownerId } }),
		payrollPeriod: await db.payrollPeriod.count({ where: { userId: ownerId } }),
		attendanceImport: await db.attendanceImport.count({
			where: { userId: ownerId },
		}),
		notification: await db.notification.count({ where: { userId: ownerId } }),
		auditLog: await db.auditLog.count({ where: { userId: ownerId } }),
	};

	console.log(`Toko: ${owner.email} (${ownerId})`);
	console.log("Saldo sebelum reset:");
	for (const account of accounts) {
		console.log(`  - ${account.name} (${account.type}): ${account.balance}`);
	}
	console.log("Data yang akan dihapus:");
	for (const [name, count] of Object.entries(counts)) {
		console.log(`  - ${name}: ${count}`);
	}
	if (latestRent?.isActive) {
		console.log(
			`\nCatatan: sewa otomatis AKTIF (${latestRent.amount}/${latestRent.method}). Setelah reset, cron berikutnya akan mencatat sewa hari ini dan mengurangi saldo. Matikan sementara di Pengaturan bila ingin saldo tetap 0.`,
		);
	}

	if (!flag("--yes")) {
		console.log("\nDry run: tidak ada data yang diubah. Tambahkan --yes untuk menjalankan.");
		return;
	}

	const backup = await buildBackup(ownerId);
	const repoRoot = fileURLToPath(new URL("../../../", import.meta.url));
	const backupDir = resolve(repoRoot, process.env.BACKUP_DIR ?? ".backups");
	await mkdir(backupDir, { recursive: true });
	const stamp = new Date().toISOString().replace(/[:.]/g, "-");
	const backupPath = join(backupDir, `reset-demo-${stamp}-${ownerId}.json`);
	const json = JSON.stringify(backup);
	await writeFile(backupPath, json, "utf8");
	console.log(`\nBackup dibuat: ${backupPath} (${json.length} bytes)`);

	const today = utcDay();
	const result = await db.$transaction(
		async (tx) => {
			const deleted: Record<string, number> = {};
			deleted.loss = (await tx.loss.deleteMany({ where: { userId: ownerId } })).count;
			deleted.order = (await tx.order.deleteMany({ where: { userId: ownerId } })).count;
			deleted.income = (await tx.income.deleteMany({ where: { userId: ownerId } })).count;
			deleted.expense = (await tx.expense.deleteMany({ where: { userId: ownerId } })).count;
			deleted.shiftRecap = (
				await tx.shiftRecap.deleteMany({ where: { userId: ownerId } })
			).count;
			deleted.balanceMovement = (
				await tx.balanceMovement.deleteMany({ where: { userId: ownerId } })
			).count;
			deleted.balanceAdjustment = (
				await tx.balanceAdjustment.deleteMany({ where: { userId: ownerId } })
			).count;
			deleted.rentCharge = (
				await tx.rentCharge.deleteMany({ where: { userId: ownerId } })
			).count;

			const periodIds = (
				await tx.payrollPeriod.findMany({
					where: { userId: ownerId },
					select: { id: true },
				})
			).map((period) => period.id);
			if (periodIds.length) {
				deleted.payrollPayment = (
					await tx.payrollPayment.deleteMany({
						where: { periodId: { in: periodIds } },
					})
				).count;
				deleted.payrollItem = (
					await tx.payrollItem.deleteMany({
						where: { periodId: { in: periodIds } },
					})
				).count;
			}
			deleted.payrollPeriod = (
				await tx.payrollPeriod.deleteMany({ where: { userId: ownerId } })
			).count;

			const importIds = (
				await tx.attendanceImport.findMany({
					where: { userId: ownerId },
					select: { id: true },
				})
			).map((item) => item.id);
			if (importIds.length) {
				deleted.attendanceRecord = (
					await tx.attendanceRecord.deleteMany({
						where: { importId: { in: importIds } },
					})
				).count;
			}
			deleted.attendanceImport = (
				await tx.attendanceImport.deleteMany({ where: { userId: ownerId } })
			).count;

			deleted.notification = (
				await tx.notification.deleteMany({ where: { userId: ownerId } })
			).count;
			deleted.auditLog = (
				await tx.auditLog.deleteMany({ where: { userId: ownerId } })
			).count;
			deleted.balanceAccount = (
				await tx.balanceAccount.updateMany({
					where: { userId: ownerId },
					data: { balance: 0 },
				})
			).count;

			// Jangan biarkan cron sewa menagih ulang hari-hari lama setelah rekap dihapus.
			const latestRent = await tx.rentSetting.findFirst({
				where: { userId: ownerId },
				orderBy: { effectiveFrom: "desc" },
			});
			if (latestRent) {
				await tx.rentSetting.deleteMany({
					where: { userId: ownerId, id: { not: latestRent.id } },
				});
				await tx.rentSetting.update({
					where: { id: latestRent.id },
					data: { effectiveFrom: today },
				});
			}

			await tx.auditLog.create({
				data: {
					userId: ownerId,
					action: "DELETE",
					entity: "demo_reset",
					reason: "Reset data demo",
					newValues: { ...deleted, backupPath },
				},
			});

			return deleted;
		},
		{ maxWait: 10_000, timeout: 60_000 },
	);

	console.log("\nSelesai. Data dihapus:");
	for (const [name, count] of Object.entries(result)) {
		console.log(`  - ${name}: ${count}`);
	}
	console.log("Saldo Cash/Transfer sudah 0. Akun Owner/Admin tidak diubah.");
}

main()
	.catch((error: unknown) => {
		console.error(error instanceof Error ? error.message : error);
		process.exitCode = 1;
	})
	.finally(async () => {
		await db.$disconnect();
	});
