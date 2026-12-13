import { Hono } from "hono";
import { apiReference } from "@scalar/hono-api-reference";

const errorResponse = {
	description: "Error response",
	content: {
		"application/json": {
			schema: {
				type: "object",
				properties: {
					message: { type: "string" },
				},
				required: ["message"],
			},
		},
	},
} as const;

const ok = { description: "Success" } as const;

export const openApiDocument = {
	openapi: "3.1.0",
	info: {
		title: "BUKU-IN API",
		version: "1.0.0",
		description:
			"Pembukuan toko: kas & transfer, pemasukan/pengeluaran, sewa, karyawan, absensi, penggajian, laporan, dan backup. Semua endpoint data memakai scope toko dari sesi Owner yang login.",
	},
	tags: [
		{ name: "Me", description: "Session and account endpoints" },
		{ name: "Feedback", description: "Product feedback submissions" },
		{ name: "Finance", description: "Saldo, transaksi, kategori, sewa, laporan" },
		{ name: "Payroll", description: "Karyawan, absensi, periode gaji" },
		{ name: "Business settings", description: "Profil usaha, admin, audit, backup" },
		{ name: "Notifications", description: "Notifikasi dan preferensinya" },
	],
	paths: {
		"/me": {
			get: { tags: ["Me"], summary: "Current session", responses: { 200: ok } },
			delete: {
				tags: ["Me"],
				summary: "Delete my account",
				responses: { 200: ok, 400: errorResponse },
			},
		},
		"/me/name": {
			patch: {
				tags: ["Me"],
				summary: "Change display name",
				responses: { 200: ok, 400: errorResponse },
			},
		},
		"/me/sign-out": {
			post: { tags: ["Me"], summary: "Sign out", responses: { 200: ok } },
		},
		"/feedback": {
			post: {
				tags: ["Feedback"],
				summary: "Submit product feedback",
				description:
					"Authenticated users can omit email. Guests must provide an email address.",
				requestBody: {
					required: true,
					content: {
						"application/json": {
							schema: {
								type: "object",
								properties: {
									message: {
										type: "string",
										minLength: 10,
										maxLength: 1000,
									},
									type: {
										type: "string",
										enum: ["bug", "feature", "general"],
									},
									email: { type: "string", format: "email" },
								},
								required: ["message", "type"],
							},
						},
					},
				},
				responses: { 200: ok, 400: errorResponse },
			},
		},
		"/finance/balances": {
			get: {
				tags: ["Finance"],
				summary: "Saldo Cash dan Transfer",
				responses: { 200: ok, 401: errorResponse },
			},
		},
		"/finance/movements": {
			get: {
				tags: ["Finance"],
				summary: "Riwayat mutasi saldo",
				parameters: [
					{ name: "accountType", in: "query", schema: { type: "string", enum: ["CASH", "TRANSFER"] } },
					{ name: "skip", in: "query", schema: { type: "integer", minimum: 0 } },
					{ name: "take", in: "query", schema: { type: "integer", minimum: 1 } },
				],
				responses: { 200: ok, 401: errorResponse },
			},
		},
		"/finance/income": {
			get: { tags: ["Finance"], summary: "Daftar pemasukan", responses: { 200: ok } },
			post: { tags: ["Finance"], summary: "Catat pemasukan", responses: { 200: ok, 400: errorResponse } },
		},
		"/finance/expense": {
			get: { tags: ["Finance"], summary: "Daftar pengeluaran", responses: { 200: ok } },
			post: { tags: ["Finance"], summary: "Catat pengeluaran", responses: { 200: ok, 400: errorResponse } },
		},
		"/finance/shift-recap": {
			post: { tags: ["Finance"], summary: "Rekap shift", responses: { 200: ok, 400: errorResponse } },
		},
		"/finance/categories": {
			get: { tags: ["Finance"], summary: "Kategori pemasukan/pengeluaran", responses: { 200: ok } },
			post: { tags: ["Finance"], summary: "Tambah kategori", responses: { 200: ok, 400: errorResponse } },
		},
		"/finance/categories/{id}": {
			patch: {
				tags: ["Finance"],
				summary: "Ubah/nonaktifkan kategori (Owner)",
				parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
				responses: { 200: ok, 403: errorResponse },
			},
		},
		"/finance/transactions/{id}": {
			patch: {
				tags: ["Finance"],
				summary: "Ubah transaksi (Admin maksimal 24 jam)",
				parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
				responses: { 200: ok, 403: errorResponse },
			},
			delete: {
				tags: ["Finance"],
				summary: "Hapus transaksi (Owner)",
				parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
				responses: { 200: ok, 403: errorResponse },
			},
		},
		"/finance/adjustment": {
			post: {
				tags: ["Finance"],
				summary: "Saldo awal / penyesuaian saldo (Owner)",
				responses: { 200: ok, 400: errorResponse },
			},
		},
		"/finance/rent": {
			get: { tags: ["Finance"], summary: "Pengaturan sewa harian", responses: { 200: ok } },
			put: { tags: ["Finance"], summary: "Ubah pengaturan sewa", responses: { 200: ok, 400: errorResponse } },
		},
		"/finance/rent/sync": {
			post: { tags: ["Finance"], summary: "Tagih sewa harian", responses: { 200: ok } },
		},
		"/finance/report": {
			get: {
				tags: ["Finance"],
				summary: "Laporan periode",
				parameters: [
					{ name: "from", in: "query", required: true, schema: { type: "string", format: "date" } },
					{ name: "to", in: "query", required: true, schema: { type: "string", format: "date" } },
				],
				responses: { 200: ok, 400: errorResponse },
			},
		},
		"/finance/report/export": {
			get: {
				tags: ["Finance"],
				summary: "Ekspor laporan ke Excel",
				responses: { 200: ok, 400: errorResponse },
			},
		},
		"/payroll/employees": {
			get: { tags: ["Payroll"], summary: "Daftar karyawan (Owner)", responses: { 200: ok } },
			post: { tags: ["Payroll"], summary: "Tambah karyawan", responses: { 200: ok, 400: errorResponse } },
		},
		"/payroll/employees/{id}": {
			patch: {
				tags: ["Payroll"],
				summary: "Ubah/nonaktifkan karyawan",
				parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
				responses: { 200: ok, 400: errorResponse },
			},
		},
		"/payroll/attendance": {
			get: { tags: ["Payroll"], summary: "Daftar impor + baris absensi", responses: { 200: ok } },
		},
		"/payroll/attendance/import": {
			post: { tags: ["Payroll"], summary: "Buat periode absensi", responses: { 200: ok, 400: errorResponse } },
		},
		"/payroll/attendance/records": {
			post: { tags: ["Payroll"], summary: "Tambah baris absensi", responses: { 200: ok, 400: errorResponse } },
		},
		"/payroll/attendance/template": {
			get: { tags: ["Payroll"], summary: "Unduh template Excel absensi", responses: { 200: ok } },
		},
		"/payroll/attendance/upload": {
			post: {
				tags: ["Payroll"],
				summary: "Impor file Excel absensi",
				requestBody: {
					required: true,
					content: {
						"multipart/form-data": {
							schema: {
								type: "object",
								properties: { file: { type: "string", format: "binary" } },
								required: ["file"],
							},
						},
					},
				},
				responses: { 200: ok, 400: errorResponse },
			},
		},
		"/payroll/periods": {
			get: { tags: ["Payroll"], summary: "Daftar periode gaji", responses: { 200: ok } },
			post: { tags: ["Payroll"], summary: "Hitung periode gaji", responses: { 200: ok, 400: errorResponse } },
		},
		"/payroll/periods/{id}": {
			get: {
				tags: ["Payroll"],
				summary: "Detail periode gaji",
				parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
				responses: { 200: ok, 404: errorResponse },
			},
		},
		"/payroll/items/{id}": {
			patch: {
				tags: ["Payroll"],
				summary: "Ubah komponen gaji karyawan",
				parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
				responses: { 200: ok, 400: errorResponse },
			},
		},
		"/payroll/periods/{id}/submit": {
			post: {
				tags: ["Payroll"],
				summary: "Ajukan periode (DRAFT → PENDING_PAYMENT)",
				parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
				responses: { 200: ok, 400: errorResponse },
			},
		},
		"/payroll/periods/{id}/pay": {
			post: {
				tags: ["Payroll"],
				summary: "Bayar periode (PENDING_PAYMENT → PAID)",
				parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
				responses: { 200: ok, 400: errorResponse },
			},
		},
		"/business-settings/profile": {
			get: { tags: ["Business settings"], summary: "Profil usaha", responses: { 200: ok } },
			put: { tags: ["Business settings"], summary: "Simpan profil usaha", responses: { 200: ok, 400: errorResponse } },
		},
		"/business-settings/admins": {
			get: { tags: ["Business settings"], summary: "Daftar admin (Owner)", responses: { 200: ok } },
			post: { tags: ["Business settings"], summary: "Undang admin", responses: { 200: ok, 400: errorResponse } },
		},
		"/business-settings/admins/{id}": {
			patch: {
				tags: ["Business settings"],
				summary: "Ubah/nonaktifkan admin",
				parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
				responses: { 200: ok, 400: errorResponse },
			},
		},
		"/business-settings/audit-logs": {
			get: { tags: ["Business settings"], summary: "Audit log", responses: { 200: ok } },
		},
		"/business-settings/export": {
			get: { tags: ["Business settings"], summary: "Ekspor semua data (JSON)", responses: { 200: ok } },
		},
		"/business-settings/backup": {
			post: { tags: ["Business settings"], summary: "Buat backup manual", responses: { 200: ok } },
		},
		"/business-settings/backups": {
			get: { tags: ["Business settings"], summary: "Daftar backup", responses: { 200: ok } },
		},
		"/business-settings/backups/{id}/file": {
			get: {
				tags: ["Business settings"],
				summary: "Unduh file backup",
				parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
				responses: { 200: ok, 404: errorResponse },
			},
		},
		"/business-settings/backups/{id}/restore": {
			post: {
				tags: ["Business settings"],
				summary: "Pulihkan dari backup tersimpan",
				parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
				responses: { 200: ok, 400: errorResponse },
			},
		},
		"/business-settings/restore": {
			post: {
				tags: ["Business settings"],
				summary: "Pulihkan dari file backup yang diunggah",
				responses: { 200: ok, 400: errorResponse },
			},
		},
		"/notifications": {
			get: { tags: ["Notifications"], summary: "Daftar notifikasi", responses: { 200: ok } },
			post: { tags: ["Notifications"], summary: "Tandai terbaca", responses: { 200: ok } },
		},
		"/notifications/preferences": {
			get: { tags: ["Notifications"], summary: "Preferensi notifikasi", responses: { 200: ok } },
			put: { tags: ["Notifications"], summary: "Simpan preferensi", responses: { 200: ok, 400: errorResponse } },
		},
	},
} as const;

export const openApiRouter = new Hono()
	.get("/openapi.json", (c) => c.json(openApiDocument))
	.get(
		"/reference",
		apiReference({
			theme: "saturn",
			pageTitle: "BUKU-IN API Reference",
			url: "/api/openapi.json",
		}),
	);