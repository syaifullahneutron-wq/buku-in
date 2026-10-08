import { Hono } from "hono";
import {
	banSchema,
	unbanSchema,
	userIdInputSchema,
	userSearchInputSchema,
	userStatisticsInputSchema,
	usersListInputSchema,
} from "@repo/validations/admin";
import { zValidator } from "../../lib/validator";
import { rateLimit } from "../../middleware/rate-limit";
import { requireAuth, type AuthEnv } from "../../middleware/auth";
import { requireAdmin } from "../../middleware/admin";
import {
	banUser,
	deleteUser,
	getUserById,
	getUsersList,
	makeAdmin,
	removeAdmin,
	searchUsersByEmail,
	unbanUser,
} from "./users";
import { getSubscriptionStatistics, getUsersStatistics } from "./statistics";

const adminGuard = [rateLimit("READ"), requireAuth, requireAdmin] as const;
const adminWriteGuard = [rateLimit("WRITE"), requireAuth, requireAdmin] as const;

const usersRouter = new Hono<AuthEnv>()
	.get("/", ...adminGuard, zValidator("query", usersListInputSchema), async (c) => {
		const result = await getUsersList(c.req.valid("query"));
		return c.json(result);
	})
	.get(
		"/search",
		...adminGuard,
		zValidator("query", userSearchInputSchema),
		async (c) => {
			const result = await searchUsersByEmail(c.req.valid("query"));
			return c.json(result);
		},
	)
	.get(
		"/:userId",
		...adminGuard,
		zValidator("param", userIdInputSchema),
		async (c) => {
			const result = await getUserById(c.req.valid("param"));
			return c.json(result);
		},
	)
	.post(
		"/:userId/ban",
		...adminWriteGuard,
		zValidator("param", userIdInputSchema),
		zValidator("json", banSchema),
		async (c) => {
			const { userId } = c.req.valid("param");
			const { reason } = c.req.valid("json");
			const session = c.get("session");
			const result = await banUser({ userId, reason }, session.user.id);
			return c.json(result);
		},
	)
	.post(
		"/:userId/unban",
		...adminWriteGuard,
		zValidator("param", userIdInputSchema),
		zValidator("json", unbanSchema),
		async (c) => {
			const { userId } = c.req.valid("param");
			const { reason } = c.req.valid("json");
			const session = c.get("session");
			const result = await unbanUser({ userId, reason }, session.user.id);
			return c.json(result);
		},
	)
	.post(
		"/:userId/delete",
		...adminWriteGuard,
		zValidator("param", userIdInputSchema),
		async (c) => {
			const { userId } = c.req.valid("param");
			const session = c.get("session");
			const result = await deleteUser({ userId }, session.user.id);
			return c.json(result);
		},
	)
	.post(
		"/:userId/make-admin",
		...adminWriteGuard,
		zValidator("param", userIdInputSchema),
		async (c) => {
			const { userId } = c.req.valid("param");
			const result = await makeAdmin({ userId });
			return c.json(result);
		},
	)
	.post(
		"/:userId/remove-admin",
		...adminWriteGuard,
		zValidator("param", userIdInputSchema),
		async (c) => {
			const { userId } = c.req.valid("param");
			const result = await removeAdmin({ userId });
			return c.json(result);
		},
	);

const statisticsRouter = new Hono<AuthEnv>()
	.get(
		"/users",
		...adminGuard,
		zValidator("query", userStatisticsInputSchema),
		async (c) => {
			const result = await getUsersStatistics(c.req.valid("query"));
			return c.json(result);
		},
	)
	.get("/subscriptions", ...adminGuard, async (c) => {
		const result = await getSubscriptionStatistics();
		return c.json(result);
	});

export const adminRouter = new Hono<AuthEnv>()
	.route("/users", usersRouter)
	.route("/statistics", statisticsRouter);
