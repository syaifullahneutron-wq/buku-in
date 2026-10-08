import { Hono } from "hono";
import { onboardingSchema } from "@repo/validations/onboarding";
import { zValidator } from "../../lib/validator";
import { rateLimit } from "../../middleware/rate-limit";
import { requireAuth, type AuthEnv } from "../../middleware/auth";
import { finishOnboarding } from "./service";

export const onboardingRouter = new Hono<AuthEnv>().post(
	"/",
	rateLimit("WRITE"),
	requireAuth,
	zValidator("json", onboardingSchema),
	async (c) => {
		const session = c.get("session");
		const result = await finishOnboarding(session, c.req.valid("json"));
		return c.json(result);
	},
);
