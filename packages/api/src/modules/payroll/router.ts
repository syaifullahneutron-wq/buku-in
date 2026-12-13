import { Hono } from "hono";
import {
	attendanceImportSchema,
	attendanceRecordSchema,
	employeeSchema,
	payrollItemUpdateSchema,
	payrollPaySchema,
	payrollPeriodSchema,
} from "@repo/validations/payroll";
import { zValidator } from "../../lib/validator";
import { rateLimit } from "../../middleware/rate-limit";
import { requireAuth, type AuthEnv } from "../../middleware/auth";
import { shopId } from "../../lib/session";
import { requireOwner } from "../../middleware/owner";
import {
	addAttendanceRecord,
	createAttendanceImport,
	createEmployee,
	createPayrollPeriod,
	deleteEmployee,
	getPayrollPeriod,
	listAttendance,
	listEmployees,
	listPayrollPeriods,
	payPayrollPeriod,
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
			return c.json(await updatePayrollItem(c.req.param("id"), c.req.valid("json")));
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
	);
