import { Hono } from "hono";
import {
	adminCreateSchema,
	auditLogQuerySchema,
	businessProfileSchema,
} from "@repo/validations/business-settings";
import { z } from "zod";
import { zValidator } from "../../lib/validator";
import { rateLimit } from "../../middleware/rate-limit";
import { requireAuth, type AuthEnv } from "../../middleware/auth";
import { requireOwner } from "../../middleware/owner";
import {
	createAdmin,
	exportAllData,
	getBusinessProfile,
	listAdmins,
	listAuditLogs,
	setAdminActive,
	upsertBusinessProfile,
} from "./service";

export const businessSettingsRouter = new Hono<AuthEnv>()
	.get("/profile", rateLimit("READ"), requireAuth, async (c) => {
		const session = c.get("session");
		return c.json(await getBusinessProfile(session.user.id));
	})
	.put(
		"/profile",
		rateLimit("WRITE"),
		requireAuth,
		requireOwner,
		zValidator("json", businessProfileSchema),
		async (c) => {
			const session = c.get("session");
			return c.json(
				await upsertBusinessProfile(session.user.id, c.req.valid("json")),
			);
		},
	)
	.get("/admins", rateLimit("READ"), requireAuth, requireOwner, async (c) => {
		const session = c.get("session");
		return c.json(await listAdmins(session.user.id));
	})
	.post(
		"/admins",
		rateLimit("WRITE"),
		requireAuth,
		requireOwner,
		zValidator("json", adminCreateSchema),
		async (c) => {
			return c.json(await createAdmin(c.req.valid("json")));
		},
	)
	.patch(
		"/admins/:id",
		rateLimit("WRITE"),
		requireAuth,
		requireOwner,
		zValidator("json", z.object({ isActive: z.boolean() })),
		async (c) => {
			const session = c.get("session");
			return c.json(
				await setAdminActive(
					session.user.id,
					c.req.param("id"),
					c.req.valid("json").isActive,
				),
			);
		},
	)
	.get(
		"/audit-logs",
		rateLimit("READ"),
		requireAuth,
		requireOwner,
		zValidator("query", auditLogQuerySchema),
		async (c) => {
			const session = c.get("session");
			return c.json(await listAuditLogs(session.user.id, c.req.valid("query")));
		},
	)
	.get("/export", rateLimit("READ"), requireAuth, requireOwner, async (c) => {
		const session = c.get("session");
		return c.json(await exportAllData(session.user.id));
	});
