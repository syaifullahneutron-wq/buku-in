import { createMiddleware } from "hono/factory";
import { $Enums } from "@repo/database/enums";
import type { AuthEnv } from "./auth";
import { fail } from "../lib/http";

// Owner-only operations (payroll, attendance, business settings, admin mgmt, backup).
export const requireOwner = createMiddleware<AuthEnv>(async (c, next) => {
	const session = c.get("session");
	if (!session || session.user.appRole !== $Enums.AppRole.OWNER) {
		fail(403, "Hanya Owner yang dapat mengakses fitur ini");
	}
	await next();
});
