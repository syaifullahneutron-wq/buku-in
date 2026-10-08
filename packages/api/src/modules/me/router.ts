import { Hono } from "hono";
import {
	changeNameSchema,
	deleteUserSchema,
} from "@repo/validations/profile";
import { zValidator } from "../../lib/validator";
import { rateLimit } from "../../middleware/rate-limit";
import { requireAuth, type AuthEnv } from "../../middleware/auth";
import { fail } from "../../lib/http";
import {
	changeName,
	deleteMyAccount,
	getCurrentSession,
	signOut,
} from "./service";

export const meRouter = new Hono<AuthEnv>()
	.get("/", rateLimit("READ"), async (c) => {
		const session = await getCurrentSession(c.req.raw.headers);
		return c.json(session);
	})
	.post("/sign-out", rateLimit("WRITE"), async (c) => {
		const result = await signOut(c.req.raw.headers);
		return c.json(result);
	})
	.patch(
		"/name",
		rateLimit("WRITE"),
		requireAuth,
		zValidator("json", changeNameSchema),
		async (c) => {
			const session = c.get("session");
			const result = await changeName(
				session.user.id,
				c.req.valid("json"),
			);
			return c.json(result);
		},
	)
	.delete(
		"/",
		rateLimit("WRITE"),
		requireAuth,
		zValidator("json", deleteUserSchema),
		async (c) => {
			const session = c.get("session");
			if (!session.user.email) {
				fail(401, "Authentication required");
			}
			const result = await deleteMyAccount(
				session.user.id,
				session.user.email,
				c.req.valid("json"),
			);
			return c.json(result);
		},
	);
