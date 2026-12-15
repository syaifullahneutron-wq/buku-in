/**
 * Self-check for backup / restore.
 * Run: pnpm --filter @repo/api check:backup
 *
 * Covers: restore brings the data back to the snapshot, a safety backup of the
 * pre-restore state is stored first, and the restore is audited with a reason.
 */
import { existsSync, rmSync } from "node:fs";
import { db } from "@repo/database";
import { createBackup, exportAllData, restoreBackup } from "./service";

function assert(condition: unknown, message: string): asserts condition {
	if (!condition) throw new Error(`FAILED: ${message}`);
}

async function main() {
	const email = `backup-check-${Date.now()}@buku-in.local`;
	const user = await db.user.create({
		data: { id: crypto.randomUUID(), name: "Backup Check", email, appRole: "OWNER" },
	});

	try {
		const income = (description: string) =>
			db.income.create({
				data: {
					userId: user.id,
					type: "ADDITIONAL",
					date: new Date("2026-01-01"),
					description,
					amount: 1_000,
					method: "CASH",
				},
			});
		await income("sebelum backup");
		const snapshot = await createBackup(user.id);

		// PRD 5.E: the backup is also written outside the database.
		assert(Boolean(snapshot.filePath), "backup must be copied to disk");
		assert(
			existsSync(snapshot.filePath!),
			`backup file missing: ${snapshot.filePath}`,
		);
		rmSync(snapshot.filePath!, { force: true });

		await income("sesudah backup");
		assert(
			(await db.income.count({ where: { userId: user.id } })) === 2,
			"two incomes before restore",
		);

		const payload = await exportAllData(user.id);
		assert(
			(payload as { incomes: unknown[] }).incomes.length === 2,
			"export must include both incomes",
		);

		const backup = await db.backup.findUniqueOrThrow({
			where: { id: snapshot.id },
			select: { payload: true },
		});
		const result = await restoreBackup(user.id, backup.payload);

		const remaining = await db.income.findMany({
			where: { userId: user.id },
			select: { description: true },
		});
		assert(remaining.length === 1, `incomes after restore: ${remaining.length}`);
		assert(
			remaining[0]?.description === "sebelum backup",
			`restored row: ${remaining[0]?.description}`,
		);

		// PRD 5.F step 1: the pre-restore state was saved before wiping.
		assert(Boolean(result.safetyBackupId), "restore must return a safety backup");
		const safety = await db.backup.findUnique({
			where: { id: result.safetyBackupId },
		});
		assert(safety !== null, "safety backup must exist");

		const audits = await db.auditLog.findMany({
			where: { userId: user.id, entity: "backup", action: "UPDATE" },
		});
		assert(audits.length > 0, "restore must be audited");
		assert(
			audits.every((row) => Boolean(row.reason)),
			"restore audit rows must carry a reason",
		);

		console.log("OK backup/restore: snapshot rollback, safety backup, audit");
	} finally {
		await db.user.delete({ where: { id: user.id } });
	}
}

main()
	.catch((error) => {
		console.error(error);
		process.exitCode = 1;
	})
	.finally(() => db.$disconnect());
