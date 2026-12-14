import ExcelJS from "exceljs";
import { db } from "@repo/database";
import { utcDay } from "../finance/service";

const HEADERS = [
	"Tanggal",
	"ID Karyawan",
	"Nama Karyawan",
	"Shift",
	"Status Kehadiran",
	"Jam Masuk",
	"Jam Pulang",
	"Status Ketepatan",
	"Status Lembur",
	"Durasi Lembur",
	"Keterangan",
];

/** Template with two sheets (PRD 3.C): instructions, then the data sheet. */
export async function buildAttendanceTemplate() {
	const workbook = new ExcelJS.Workbook();
	const guide = workbook.addWorksheet("Petunjuk");
	guide.columns = [{ width: 100 }];
	guide.addRows([
		["Template Absensi BUKU-IN"],
		[""],
		["1. Isi sheet 'Data Absensi' dan jangan mengubah nama atau urutan kolom."],
		["2. Tanggal: YYYY-MM-DD. Jam: HH:MM (24 jam)."],
		["3. Satu baris = satu karyawan pada satu tanggal."],
		["4. ID Karyawan adalah identitas utama; isi dari menu Karyawan."],
		["5. Status Kehadiran: Hadir, Izin, Sakit, atau Alpha."],
		["6. Status Ketepatan (Tepat Waktu/Terlambat) dan Status Lembur dibaca apa adanya dari mesin fingerprint."],
		["7. Simpan sebagai .xlsx lalu unggah di halaman Absensi."],
	]);
	guide.getRow(1).font = { bold: true, size: 14 };

	const sheet = workbook.addWorksheet("Data Absensi");
	sheet.columns = HEADERS.map((header) => ({ header, width: 18 }));
	sheet.addRow([
		"2026-01-31",
		"",
		"Contoh: Budi",
		"Pagi",
		"Hadir",
		"08:00",
		"17:00",
		"Tepat Waktu",
		"",
		"",
		"",
	]);
	sheet.getRow(1).font = { bold: true };

	return Buffer.from(await workbook.xlsx.writeBuffer());
}

type ParsedRow = {
	date: Date;
	statusKehadiran?: string;
	shift?: string;
	jamMasuk?: string;
	jamPulang?: string;
	statusKetepatan?: string;
	statusLembur?: string;
	durasiLembur?: number;
	keterangan?: string;
	employeeId?: string;
	employeeName?: string;
};

const text = (value: unknown): string | undefined => {
	if (value === null || value === undefined) return undefined;
	// Time cells often come back as Date objects; keep only the clock part.
	if (value instanceof Date) {
		return value.toISOString().slice(11, 16);
	}
	return String(value).trim() || undefined;
};

function parseDate(value: unknown): Date | null {
	if (value instanceof Date) return utcDay(value);
	const raw = text(value);
	if (!raw) return null;
	const date = new Date(`${raw}T00:00:00Z`);
	return Number.isNaN(date.getTime()) ? null : date;
}

export async function importAttendanceXlsx(
	userId: string,
	buffer: ArrayBuffer,
	fileName: string,
	options: { force?: boolean } = {},
) {
	const workbook = new ExcelJS.Workbook();
	await workbook.xlsx.load(buffer);
	const sheet =
		workbook.getWorksheet("Data Absensi") ?? workbook.worksheets.at(-1);
	if (!sheet) {
		throw new Error("Sheet 'Data Absensi' tidak ditemukan");
	}

	const employees = await db.employee.findMany({ where: { userId } });
	const byId = new Map(employees.map((emp) => [emp.id, emp.id]));
	const byName = new Map(
		employees.map((emp) => [emp.fullName.trim().toLowerCase(), emp.id]),
	);
	// PRD 3.C: names the Owner already mapped are reused on the next upload.
	const savedMappings = await db.attendanceNameMapping.findMany({
		where: { userId },
		select: { sourceName: true, employeeId: true },
	});
	const saved = new Map(savedMappings.map((row) => [row.sourceName, row.employeeId]));

	const rows: ParsedRow[] = [];
	const unmapped: string[] = [];
	const learned: Array<{ sourceName: string; employeeId: string }> = [];
	sheet.eachRow((row, index) => {
		if (index === 1) return;
		const cell = (col: number) => row.getCell(col).value;
		const date = parseDate(cell(1));
		if (!date) return;
		const employeeName = text(cell(3));
		const rawId = text(cell(2));
		const key = employeeName?.toLowerCase();
		const employeeId =
			(rawId ? byId.get(rawId) : undefined) ??
			(key ? byName.get(key) : undefined) ??
			(key ? saved.get(key) : undefined);
		// A name that resolved by name (not by ID) is remembered for next time.
		if (employeeId && key && !rawId && !byName.has(key)) {
			learned.push({ sourceName: key, employeeId });
		}
		const parsed: ParsedRow = {
			date,
			employeeId,
			employeeName,
			shift: text(cell(4)),
			statusKehadiran: text(cell(5)),
			jamMasuk: text(cell(6)),
			jamPulang: text(cell(7)),
			statusKetepatan: text(cell(8)),
			statusLembur: text(cell(9)),
			durasiLembur: Number(text(cell(10))) || undefined,
			keterangan: text(cell(11)),
		};
		// PRD 3.C: unmapped names never reach payroll, the Owner confirms them.
		if (!employeeId && employeeName) unmapped.push(employeeName);
		rows.push(parsed);
	});

	if (rows.length === 0) {
		throw new Error("Tidak ada baris absensi yang bisa dibaca");
	}

	const dates = rows.map((row) => row.date.getTime());
	const periodStart = new Date(Math.min(...dates));
	const periodEnd = new Date(Math.max(...dates));

	// PRD 3.D: re-uploading a period replaces its data, after confirmation.
	const overlapping = {
		userId,
		periodStart: { lte: periodEnd },
		periodEnd: { gte: periodStart },
	};
	const existing = await db.attendanceImport.findFirst({
		where: overlapping,
		orderBy: { uploadedAt: "desc" },
		select: { id: true, fileName: true, uploadedAt: true },
	});
	if (existing && !options.force) {
		return { requiresConfirm: true as const, existing };
	}

	return db.$transaction(async (tx) => {
		if (existing) {
			// The old file stays archived, but its rows no longer feed payroll.
			await tx.attendanceRecord.deleteMany({
				where: { import: overlapping },
			});
		}
		const imported = await tx.attendanceImport.create({
			data: {
				userId,
				fileName,
				fileUrl: `upload/${fileName}`,
				fileData: Buffer.from(buffer),
				uploadedById: userId,
				periodStart,
				periodEnd,
			},
		});
		const mapped = rows.filter((row) => row.employeeId);
		if (mapped.length) {
			await tx.attendanceRecord.createMany({
				data: mapped.map((row) => ({
					importId: imported.id,
					employeeId: row.employeeId!,
					date: row.date,
					shift: row.shift,
					statusKehadiran: row.statusKehadiran,
					jamMasuk: row.jamMasuk,
					jamPulang: row.jamPulang,
					statusKetepatan: row.statusKetepatan,
					statusLembur: row.statusLembur,
					durasiLembur: row.durasiLembur,
					keterangan: row.keterangan,
					isMapped: true,
				})),
			});
		}
		for (const mapping of learned) {
			await tx.attendanceNameMapping.upsert({
				where: {
					userId_sourceName: {
						userId,
						sourceName: mapping.sourceName,
					},
				},
				create: { userId, ...mapping },
				update: { employeeId: mapping.employeeId },
			});
		}
		return {
			importId: imported.id,
			total: rows.length,
			saved: mapped.length,
			unmapped: [...new Set(unmapped)],
		};
	});
}

