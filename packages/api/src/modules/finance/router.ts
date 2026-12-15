import { Hono } from "hono";
import {
	adjustmentSchema,
	categorySchema,
	categoryUpdateSchema,
	expenseSchema,
	incomeSchema,
	movementQuerySchema,
	reportQuerySchema,
	rentSettingSchema,
	rentSyncSchema,
	shiftRecapSchema,
	transactionDeleteSchema,
	transactionUpdateSchema,
} from "@repo/validations/finance";
import { zValidator } from "../../lib/validator";
import { rateLimit } from "../../middleware/rate-limit";
import { requireAuth, type AuthEnv } from "../../middleware/auth";
import { shopId } from "../../lib/session";
import { requireOwner } from "../../middleware/owner";
import { exportReportXlsx } from "./export";
import {
	assertReportRange,
	createAdjustment,
	createCategory,
	createExpense,
	createIncome,
	createShiftRecap,
	deleteTransaction,
	getBalances,
	getRentSetting,
	getReport,
	listCategories,
	listMovements,
	syncRentCharges,
	updateCategory,
	updateTransaction,
	upsertRentSetting,
} from "./service";

export const financeRouter = new Hono<AuthEnv>()
	.get("/balances", rateLimit("READ"), requireAuth, async (c) => {
		const session = c.get("session");
		const result = await getBalances(shopId(session));
		return c.json(result);
	})
	.get(
		"/movements",
		rateLimit("READ"),
		requireAuth,
		zValidator("query", movementQuerySchema),
		async (c) => {
			const session = c.get("session");
			const result = await listMovements(
				shopId(session),
				c.req.valid("query"),
				session.user.appRole,
				session.user.id,
			);
			return c.json(result);
		},
	)
	.get(
		"/report/export",
		rateLimit("READ"),
		requireAuth,
		zValidator("query", reportQuerySchema),
		async (c) => {
			const session = c.get("session");
			const query = c.req.valid("query");
			assertReportRange(session.user.appRole, query);
			const file = await exportReportXlsx(shopId(session), query);
			return c.body(file as never, 200, {
				"Content-Type":
					"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
				"Content-Disposition": `attachment; filename="laporan-${query.from.toISOString().slice(0, 10)}-${query.to.toISOString().slice(0, 10)}.xlsx"`,
			});
		},
	)
	.get(
		"/report",
		rateLimit("READ"),
		requireAuth,
		zValidator("query", reportQuerySchema),
		async (c) => {
			const session = c.get("session");
			const query = c.req.valid("query");
			assertReportRange(session.user.appRole, query);
			return c.json(await getReport(shopId(session), query));
		},
	)
	.get("/categories", rateLimit("READ"), requireAuth, async (c) => {
		const session = c.get("session");
		const result = await listCategories(shopId(session));
		return c.json(result);
	})
	.post(
		"/categories",
		rateLimit("WRITE"),
		requireAuth,
		requireOwner,
		zValidator("json", categorySchema),
		async (c) => {
			const session = c.get("session");
			const result = await createCategory(shopId(session), c.req.valid("json"));
			return c.json(result);
		},
	)
	.patch(
		"/categories/:id",
		rateLimit("WRITE"),
		requireAuth,
		requireOwner,
		zValidator("json", categoryUpdateSchema),
		async (c) => {
			const session = c.get("session");
			const result = await updateCategory(
				shopId(session),
				c.req.param("id"),
				c.req.valid("json"),
			);
			return c.json(result);
		},
	)
	.post(
		"/income",
		rateLimit("WRITE"),
		requireAuth,
		zValidator("json", incomeSchema),
		async (c) => {
			const session = c.get("session");
			const result = await createIncome(
				shopId(session),
				c.req.valid("json"),
				session.user.id,
			);
			return c.json(result);
		},
	)
	.post(
		"/expense",
		rateLimit("WRITE"),
		requireAuth,
		zValidator("json", expenseSchema),
		async (c) => {
			const session = c.get("session");
			const result = await createExpense(
				shopId(session),
				c.req.valid("json"),
				session.user.id,
			);
			return c.json(result);
		},
	)
	.post(
		"/shift-recap",
		rateLimit("WRITE"),
		requireAuth,
		zValidator("json", shiftRecapSchema),
		async (c) => {
			const session = c.get("session");
			const result = await createShiftRecap(
				shopId(session),
				c.req.valid("json"),
				session.user.id,
			);
			return c.json(result);
		},
	)
	.post(
		"/adjustment",
		rateLimit("WRITE"),
		requireAuth,
		requireOwner,
		zValidator("json", adjustmentSchema),
		async (c) => {
			const session = c.get("session");
			const result = await createAdjustment(
				shopId(session),
				c.req.valid("json"),
			);
			return c.json(result);
		},
	)
	.get("/rent", rateLimit("READ"), requireAuth, requireOwner, async (c) => {
		const session = c.get("session");
		const result = await getRentSetting(shopId(session));
		return c.json(result);
	})
	.put(
		"/rent",
		rateLimit("WRITE"),
		requireAuth,
		requireOwner,
		zValidator("json", rentSettingSchema),
		async (c) => {
			const session = c.get("session");
			const result = await upsertRentSetting(
				shopId(session),
				c.req.valid("json"),
			);
			return c.json(result);
		},
	)
	.post(
		"/rent/sync",
		rateLimit("WRITE"),
		requireAuth,
		requireOwner,
		zValidator("json", rentSyncSchema),
		async (c) => {
			const result = await syncRentCharges(c.req.valid("json").targetDate);
			return c.json(result);
		},
	)
	.patch(
		"/transactions/:id",
		rateLimit("WRITE"),
		requireAuth,
		zValidator("json", transactionUpdateSchema),
		async (c) => {
			const session = c.get("session");
			const result = await updateTransaction(
				shopId(session),
				session.user.appRole,
				session.user.id,
				c.req.param("id"),
				c.req.valid("json"),
			);
			return c.json(result);
		},
	)
	.delete(
		"/transactions/:id",
		rateLimit("WRITE"),
		requireAuth,
		zValidator("json", transactionDeleteSchema),
		async (c) => {
			const session = c.get("session");
			const result = await deleteTransaction(
				shopId(session),
				session.user.appRole,
				session.user.id,
				c.req.param("id"),
				c.req.valid("json"),
			);
			return c.json(result);
		},
	);
