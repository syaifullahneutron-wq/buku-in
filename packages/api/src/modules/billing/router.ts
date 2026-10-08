import { Hono } from "hono";
import { checkoutSchema } from "@repo/validations/subscription";
import { zValidator } from "../../lib/validator";
import { rateLimit } from "../../middleware/rate-limit";
import { requireAuth, type AuthEnv } from "../../middleware/auth";
import { getSessionFromHeaders } from "../../lib/session";
import { paymentsService } from "./payments.service";
import { fail } from "../../lib/http";

export const billingRouter = new Hono<AuthEnv>()
	.post(
		"/checkout",
		rateLimit("WRITE"),
		requireAuth,
		zValidator("json", checkoutSchema),
		async (c) => {
			const session = c.get("session");
			const result = await paymentsService.createCheckout(
				c.req.valid("json"),
				session,
			);
			return c.json(result);
		},
	)
	.post("/portal", rateLimit("WRITE"), requireAuth, async (c) => {
		const session = c.get("session");
		if (!session.user.email) {
			fail(401, "Authentication required");
		}
		const result = await paymentsService.openPortal({
			email: session.user.email,
			userId: session.user.id,
		});
		return c.json(result);
	})
	.post("/cancel", rateLimit("WRITE"), requireAuth, async (c) => {
		const session = c.get("session");
		const result = await paymentsService.cancel({
			userId: session.user.id,
		});
		return c.json(result);
	})
	.get("/subscription", rateLimit("READ"), async (c) => {
		const session = await getSessionFromHeaders(c.req.raw.headers);
		const result = await paymentsService.getSubscriptionDetails(
			session?.user.id,
		);
		return c.json(result);
	});
