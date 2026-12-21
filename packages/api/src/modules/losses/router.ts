import { Hono } from "hono";
import { lossSchema, lossUpdateSchema } from "@repo/validations/finance";
import { zValidator } from "../../lib/validator";
import { rateLimit } from "../../middleware/rate-limit";
import { requireAuth, type AuthEnv } from "../../middleware/auth";
import { shopId } from "../../lib/session";
import { createLoss, deleteLoss, listLosses, updateLoss } from "./service";

export const lossesRouter = new Hono<AuthEnv>()
	.get("/", rateLimit("READ"), requireAuth, async (c) => {
		const session = c.get("session");
		return c.json(await listLosses(shopId(session)));
	})
	.post(
		"/",
		rateLimit("WRITE"),
		requireAuth,
		zValidator("json", lossSchema),
		async (c) => {
			const session = c.get("session");
			const result = await createLoss(
				shopId(session),
				session.user.id,
				c.req.valid("json"),
			);
			return c.json(result);
		},
	)
	.patch(
		"/:id",
		rateLimit("WRITE"),
		requireAuth,
		zValidator("json", lossUpdateSchema),
		async (c) => {
			const session = c.get("session");
			const result = await updateLoss(
				shopId(session),
				session.user.id,
				c.req.param("id"),
				c.req.valid("json"),
			);
			return c.json(result);
		},
	)
	.delete("/:id", rateLimit("WRITE"), requireAuth, async (c) => {
		const session = c.get("session");
		const result = await deleteLoss(
			shopId(session),
			session.user.id,
			c.req.param("id"),
		);
		return c.json(result);
	});
