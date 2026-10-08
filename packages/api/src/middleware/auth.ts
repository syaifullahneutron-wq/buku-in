import { createMiddleware } from "hono/factory";
import type { SafeSession } from "@repo/validations/user";
import { getSessionFromHeaders } from "../lib/session";
import { fail } from "../lib/http";

export type AuthEnv = {
	Variables: {
		session: SafeSession;
	};
};

export const requireAuth = createMiddleware<AuthEnv>(async (c, next) => {
	const session = await getSessionFromHeaders(c.req.raw.headers);
	if (!session) {
		fail(401, "Authentication required");
	}
	c.set("session", session);
	await next();
});
