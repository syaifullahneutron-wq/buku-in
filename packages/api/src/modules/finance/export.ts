import ExcelJS from "exceljs";
import type { ReportQueryData } from "@repo/validations/finance";
import { getBusinessProfile } from "../business-settings/service";
import { getReport } from "./service";

const rupiah = '_-"Rp"* #,##0_-;-"Rp"* #,##0_-;_-"Rp"* "-"_-';

/**
 * Excel version of the period report (PRD 1.D). Built from the same numbers as
 * the on-screen report so the file and the page cannot disagree.
 */
export async function exportReportXlsx(userId: string, query: ReportQueryData) {
	const report = await getReport(userId, query);
	const profile = await getBusinessProfile(userId);
	const workbook = new ExcelJS.Workbook();
	workbook.creator = "BUKU-IN";

	const summary = workbook.addWorksheet("Ringkasan");
	summary.columns = [
		{ header: "Keterangan", key: "label", width: 28 },
		{ header: "Nilai", key: "value", width: 18, style: { numFmt: rupiah } },
	];
	// PRD 4.G: the export carries the shop identity above the numbers.
	if (profile) {
		summary.addRows([
			{ label: profile.businessName },
			{ label: profile.address ?? "" },
			{ label: profile.phone ?? "" },
			{ label: "" },
		]);
		if (profile.logoUrl?.startsWith("data:image/")) {
			const [meta, base64] = profile.logoUrl.split(",");
			const extension = meta.includes("png") ? "png" : "jpeg";
			const imageId = workbook.addImage({ base64, extension });
			// Floats beside the identity rows so the text stays readable.
			summary.addImage(imageId, {
				tl: { col: 2, row: 0 },
				ext: { width: 96, height: 48 },
			});
		}
	}
	summary.addRows([
		{ label: "Periode", value: `${report.from} s/d ${report.to}` },
		{ label: "Total Pemasukan", value: report.totalIncome },
		{ label: "Total Pengeluaran", value: report.totalExpense },
		{ label: "Laba Bersih", value: report.net },
		{ label: "Pemasukan Shift Pagi", value: report.shift.pagi },
		{ label: "Pemasukan Shift Malam", value: report.shift.malam },
		{ label: "Cash Masuk", value: report.method.cashIn },
		{ label: "Cash Keluar", value: report.method.cashOut },
		{ label: "Transfer Masuk", value: report.method.transferIn },
		{ label: "Transfer Keluar", value: report.method.transferOut },
		{ label: "Biaya Sewa", value: report.rent },
		{ label: "Biaya Gaji", value: report.payroll },
		{ label: "Pesanan Belum Dibayar", value: report.orders.pendingAmount },
		{ label: "Pesanan Hangus", value: report.orders.cancelledAmount },
		{ label: "Total Rugi", value: report.loss.total },
	]);
	summary.getColumn("value").numFmt = rupiah;
	summary.getRow(1).font = { bold: true };

	const daily = workbook.addWorksheet("Harian");
	daily.columns = [
		{ header: "Tanggal", key: "date", width: 14 },
		{ header: "Pemasukan", key: "income", width: 16 },
		{ header: "Pengeluaran", key: "expense", width: 16 },
		{ header: "Bersih", key: "net", width: 16 },
	];
	daily.addRows(report.daily);
	for (const key of ["income", "expense", "net"]) daily.getColumn(key).numFmt = rupiah;
	daily.getRow(1).font = { bold: true };

	const categories = workbook.addWorksheet("Kategori");
	categories.columns = [
		{ header: "Kategori", key: "name", width: 32 },
		{ header: "Nominal", key: "amount", width: 16 },
	];
	categories.addRows(report.categories);
	categories.getColumn("amount").numFmt = rupiah;
	categories.getRow(1).font = { bold: true };

	const losses = workbook.addWorksheet("Rugi");
	losses.columns = [
		{ header: "Tanggal", key: "date", width: 14 },
		{ header: "Keterangan", key: "description", width: 40 },
		{ header: "Sumber", key: "source", width: 12 },
		{ header: "Nominal", key: "amount", width: 16 },
	];
	losses.addRows(
		report.loss.rows.map((row) => ({
			...row,
			source: row.source === "ORDER" ? "Pesanan hangus" : "Manual",
		})),
	);
	losses.getColumn("amount").numFmt = rupiah;
	losses.getRow(1).font = { bold: true };

	const buffer = await workbook.xlsx.writeBuffer();
	return Buffer.from(buffer);
}
