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
import { shopId } from "../../lib/session";
import {
	createAdmin,
	createBackup,
	exportAllData,
	getBackup,
	getBusinessProfile,
	listAdmins,
	listAuditLogs,
	listBackups,
	listLoginFailures,
	listLoginSessions,
	removeAdminAccess,
	resendAdminInvite,
	restoreBackup,
	setAdminActive,
	upsertBusinessProfile,
} from "./service";

export const businessSettingsRouter = new Hono<AuthEnv>()
	.get("/profile", rateLimit("READ"), requireAuth, async (c) => {
		const session = c.get("session");
		return c.json(await getBusinessProfile(shopId(session)));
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
				await upsertBusinessProfile(shopId(session), c.req.valid("json")),
			);
		},
	)
	.get("/admins", rateLimit("READ"), requireAuth, requireOwner, async (c) => {
		const session = c.get("session");
		return c.json(await listAdmins(session.user.id));
	})
	.get("/sessions", rateLimit("READ"), requireAuth, requireOwner, async (c) => {
		const session = c.get("session");
		return c.json(await listLoginSessions(shopId(session)));
	})
	.get("/login-failures", rateLimit("READ"), requireAuth, requireOwner, async (c) => {
		const session = c.get("session");
		return c.json(await listLoginFailures(shopId(session)));
	})
	.post(
		"/admins",
		rateLimit("WRITE"),
		requireAuth,
		requireOwner,
		zValidator("json", adminCreateSchema),
		async (c) => {
			const session = c.get("session");
			return c.json(await createAdmin(shopId(session), c.req.valid("json")));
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
	.delete("/admins/:id", rateLimit("WRITE"), requireAuth, requireOwner, async (c) => {
		const session = c.get("session");
		return c.json(await removeAdminAccess(session.user.id, c.req.param("id")));
	})
	.post(
		"/admins/:id/invite",
		rateLimit("STRICT"),
		requireAuth,
		requireOwner,
		async (c) => {
			const session = c.get("session");
			return c.json(
				await resendAdminInvite(session.user.id, c.req.param("id")),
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
		return c.json(await exportAllData(shopId(session)));
	})
	.post("/backup", rateLimit("WRITE"), requireAuth, requireOwner, async (c) => {
		const session = c.get("session");
		return c.json(await createBackup(shopId(session)));
	})
	.get("/backups", rateLimit("READ"), requireAuth, requireOwner, async (c) => {
		const session = c.get("session");
		return c.json(await listBackups(shopId(session)));
	})
	.get(
		"/backups/:id/file",
		rateLimit("READ"),
		requireAuth,
		requireOwner,
		async (c) => {
			const session = c.get("session");
			const backup = await getBackup(shopId(session), c.req.param("id"));
			return c.json(backup.payload);
		},
	)
	.post(
		"/backups/:id/restore",
		rateLimit("WRITE"),
		requireAuth,
		requireOwner,
		async (c) => {
			const session = c.get("session");
			const backup = await getBackup(shopId(session), c.req.param("id"));
			return c.json(await restoreBackup(shopId(session), backup.payload));
		},
	)
	.post("/restore", rateLimit("WRITE"), requireAuth, requireOwner, async (c) => {
		const session = c.get("session");
		return c.json(await restoreBackup(shopId(session), await c.req.json()));
	});
