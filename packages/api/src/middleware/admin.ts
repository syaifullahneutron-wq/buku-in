import { createMiddleware } from "hono/factory";
import { $Enums } from "@repo/database";
import type { AuthEnv } from "./auth";
import { fail } from "../lib/http";

export const requireAdmin = createMiddleware<AuthEnv>(async (c, next) => {
	const session = c.get("session");
	if (!session || session.user.role !== $Enums.Role.ADMIN) {
		fail(403, "Unauthorized");
	}
	await next();
});
