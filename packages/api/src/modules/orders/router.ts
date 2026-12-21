import { Hono } from "hono";
import { orderPaySchema } from "@repo/validations/finance";
import { zValidator } from "../../lib/validator";
import { rateLimit } from "../../middleware/rate-limit";
import { requireAuth, type AuthEnv } from "../../middleware/auth";
import { shopId } from "../../lib/session";
import { cancelOrder, listOrders, payOrder, type OrderStatusFilter } from "./service";

const statuses = new Set<OrderStatusFilter>(["PENDING", "PAID", "CANCELLED"]);

export const ordersRouter = new Hono<AuthEnv>()
	.get("/", rateLimit("READ"), requireAuth, async (c) => {
		const session = c.get("session");
		const raw = c.req.query("status") as OrderStatusFilter | undefined;
		const status = raw && statuses.has(raw) ? raw : "PENDING";
		return c.json(await listOrders(shopId(session), status));
	})
	.post(
		"/:id/pay",
		rateLimit("WRITE"),
		requireAuth,
		zValidator("json", orderPaySchema),
		async (c) => {
			const session = c.get("session");
			const result = await payOrder(
				shopId(session),
				session.user.id,
				c.req.param("id"),
				c.req.valid("json"),
			);
			return c.json(result);
		},
	)
	.post("/:id/cancel", rateLimit("WRITE"), requireAuth, async (c) => {
		const session = c.get("session");
		const result = await cancelOrder(
			shopId(session),
			session.user.id,
			c.req.param("id"),
		);
		return c.json(result);
	});
