import { Hono } from "hono";
import {
	adjustmentSchema,
	categorySchema,
	expenseSchema,
	incomeSchema,
	movementQuerySchema,
	rentSettingSchema,
	rentSyncSchema,
	shiftRecapSchema,
	transactionDeleteSchema,
	transactionUpdateSchema,
} from "@repo/validations/finance";
import { zValidator } from "../../lib/validator";
import { rateLimit } from "../../middleware/rate-limit";
import { requireAuth, type AuthEnv } from "../../middleware/auth";
import { requireOwner } from "../../middleware/owner";
import {
	createAdjustment,
	createCategory,
	createExpense,
	createIncome,
	createShiftRecap,
	deleteTransaction,
	getBalances,
	getRentSetting,
	listCategories,
	listMovements,
	syncRentCharges,
	updateTransaction,
	upsertRentSetting,
} from "./service";

export const financeRouter = new Hono<AuthEnv>()
	.get("/balances", rateLimit("READ"), requireAuth, async (c) => {
		const session = c.get("session");
		const result = await getBalances(session.user.id);
		return c.json(result);
	})
	.get(
		"/movements",
		rateLimit("READ"),
		requireAuth,
		zValidator("query", movementQuerySchema),
		async (c) => {
			const session = c.get("session");
			const result = await listMovements(session.user.id, c.req.valid("query"));
			return c.json(result);
		},
	)
	.get("/categories", rateLimit("READ"), requireAuth, async (c) => {
		const session = c.get("session");
		const result = await listCategories(session.user.id);
		return c.json(result);
	})
	.post(
		"/categories",
		rateLimit("WRITE"),
		requireAuth,
		zValidator("json", categorySchema),
		async (c) => {
			const session = c.get("session");
			const result = await createCategory(session.user.id, c.req.valid("json"));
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
			const result = await createIncome(session.user.id, c.req.valid("json"));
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
			const result = await createExpense(session.user.id, c.req.valid("json"));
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
				session.user.id,
				c.req.valid("json"),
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
				session.user.id,
				c.req.valid("json"),
			);
			return c.json(result);
		},
	)
	.get("/rent", rateLimit("READ"), requireAuth, requireOwner, async (c) => {
		const session = c.get("session");
		const result = await getRentSetting(session.user.id);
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
				session.user.id,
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
				session.user.id,
				session.user.appRole,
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
				session.user.id,
				session.user.appRole,
				c.req.param("id"),
				c.req.valid("json"),
			);
			return c.json(result);
		},
	);
