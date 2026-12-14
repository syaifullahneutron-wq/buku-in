import { Hono } from "hono";
import {
	attendanceImportSchema,
	attendanceRecordSchema,
	employeeSchema,
	payrollCancelSchema,
	payrollItemUpdateSchema,
	payrollPaySchema,
	payrollPeriodSchema,
	payrollRuleSchema,
} from "@repo/validations/payroll";
import { zValidator } from "../../lib/validator";
import { rateLimit } from "../../middleware/rate-limit";
import { requireAuth, type AuthEnv } from "../../middleware/auth";
import { shopId } from "../../lib/session";
import { requireOwner } from "../../middleware/owner";
import { buildAttendanceTemplate, importAttendanceXlsx } from "./attendance";
import {
	addAttendanceRecord,
	cancelPayrollPayment,
	createAttendanceImport,
	createEmployee,
	createPayrollPeriod,
	deleteEmployee,
	getAttendanceFile,
	getPayrollPeriod,
	getPayrollRule,
	listAttendance,
	listEmployees,
	listPayrollPeriods,
	payPayrollPeriod,
	revertPayrollPeriod,
	savePayrollRule,
	submitPayrollPeriod,
	updateEmployee,
	updatePayrollItem,
} from "./service";

export const payrollRouter = new Hono<AuthEnv>()
	.use(rateLimit("READ"), requireAuth, requireOwner)	.get("/employees", async (c) => {
		const session = c.get("session");
		return c.json(await listEmployees(shopId(session)));
	})
	.post(
		"/employees",
		rateLimit("WRITE"),
		zValidator("json", employeeSchema),
		async (c) => {
			const session = c.get("session");
			return c.json(await createEmployee(shopId(session), c.req.valid("json")));
		},
	)
	.patch(
		"/employees/:id",
		rateLimit("WRITE"),
		zValidator("json", employeeSchema.partial()),
		async (c) => {
			const session = c.get("session");
			return c.json(
				await updateEmployee(
					shopId(session),
					c.req.param("id"),
					c.req.valid("json"),
				),
			);
		},
	)
	.delete("/employees/:id", rateLimit("WRITE"), async (c) => {
		const session = c.get("session");
		return c.json(await deleteEmployee(shopId(session), c.req.param("id")));
	})
	.get("/attendance", async (c) => {
		const session = c.get("session");
		return c.json(await listAttendance(shopId(session), c.req.query("importId")));
	})
	.get("/rules", async (c) => {
		const session = c.get("session");
		return c.json(await getPayrollRule(shopId(session)));
	})
	.put(
		"/rules",
		rateLimit("WRITE"),
		zValidator("json", payrollRuleSchema),
		async (c) => {
			const session = c.get("session");
			return c.json(await savePayrollRule(shopId(session), c.req.valid("json")));
		},
	)
	.get("/attendance/template", rateLimit("READ"), async (c) => {
		const file = await buildAttendanceTemplate();
		return c.body(file as never, 200, {
			"Content-Type":
				"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
			"Content-Disposition": 'attachment; filename="template-absensi.xlsx"',
		});
	})
	.post("/attendance/upload", rateLimit("WRITE"), async (c) => {
		const session = c.get("session");
		const form = await c.req.formData();
		const file = form.get("file");
		if (!(file instanceof File)) {
			return c.json({ message: "File absensi wajib diunggah" }, 400);
		}
		try {
			const result = await importAttendanceXlsx(
				shopId(session),
				await file.arrayBuffer(),
				file.name,
				{ force: form.get("force") === "1" },
			);
			if ("requiresConfirm" in result) {
				return c.json(
					{
						message: `Periode ini sudah punya file ${result.existing.fileName}. Data lamanya akan diganti.`,
						...result,
					},
					409,
				);
			}
			return c.json(result);
		} catch (error) {
			return c.json(
				{
					message:
						error instanceof Error
							? error.message
							: "File absensi tidak bisa dibaca",
				},
				400,
			);
		}
	})
	.get("/attendance/imports/:id/file", rateLimit("READ"), async (c) => {
		const session = c.get("session");
		const item = await getAttendanceFile(shopId(session), c.req.param("id"));
		if (!item.fileData) {
			return c.json({ message: "File asli tidak tersimpan" }, 404);
		}
		return c.body(new Uint8Array(item.fileData), 200, {
			"Content-Type":
				"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
			"Content-Disposition": `attachment; filename="${item.fileName}"`,
		});
	})
	.post(
		"/attendance/import",
		rateLimit("WRITE"),
		zValidator("json", attendanceImportSchema),
		async (c) => {
			const session = c.get("session");
			return c.json(
				await createAttendanceImport(shopId(session), c.req.valid("json")),
			);
		},
	)
	.post(
		"/attendance/records",
		rateLimit("WRITE"),
		zValidator("json", attendanceRecordSchema),
		async (c) => {
			const session = c.get("session");
			return c.json(
				await addAttendanceRecord(shopId(session), c.req.valid("json")),
			);
		},
	)
	.post(
		"/periods",
		rateLimit("WRITE"),
		zValidator("json", payrollPeriodSchema),
		async (c) => {
			const session = c.get("session");
			return c.json(
				await createPayrollPeriod(shopId(session), c.req.valid("json")),
			);
		},
	)
	.get("/periods", async (c) => {
		const session = c.get("session");
		return c.json(await listPayrollPeriods(shopId(session)));
	})
	.get("/periods/:id", async (c) => {		const session = c.get("session");
		return c.json(await getPayrollPeriod(shopId(session), c.req.param("id")));
	})
	.patch(
		"/items/:id",
		rateLimit("WRITE"),
		zValidator("json", payrollItemUpdateSchema),
		async (c) => {
			const session = c.get("session");
			return c.json(
				await updatePayrollItem(
					shopId(session),
					c.req.param("id"),
					c.req.valid("json"),
				),
			);
		},
	)
	.post("/periods/:id/submit", rateLimit("WRITE"), async (c) => {
		const session = c.get("session");
		return c.json(
			await submitPayrollPeriod(shopId(session), c.req.param("id")),
		);
	})
	.post(
		"/periods/:id/pay",
		rateLimit("WRITE"),
		zValidator("json", payrollPaySchema),
		async (c) => {
			const session = c.get("session");
			return c.json(
				await payPayrollPeriod(
					shopId(session),
					c.req.param("id"),
					c.req.valid("json").method,
				),
			);
		},
	)
	.post(
		"/periods/:id/cancel",
		rateLimit("WRITE"),
		zValidator("json", payrollCancelSchema),
		async (c) => {
			const session = c.get("session");
			return c.json(
				await cancelPayrollPayment(
					shopId(session),
					c.req.param("id"),
					c.req.valid("json"),
				),
			);
		},
	)
	.post(
		"/periods/:id/revert",
		rateLimit("WRITE"),
		zValidator("json", payrollCancelSchema),
		async (c) => {
			const session = c.get("session");
			return c.json(
				await revertPayrollPeriod(
					shopId(session),
					c.req.param("id"),
					c.req.valid("json").reason,
				),
			);
		},
	);
