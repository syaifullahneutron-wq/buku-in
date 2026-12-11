import { Hono } from "hono";
import {
	markReadSchema,
	notificationPreferenceSchema,
	notificationQuerySchema,
} from "@repo/validations/notifications";
import { zValidator } from "../../lib/validator";
import { rateLimit } from "../../middleware/rate-limit";
import { requireAuth, type AuthEnv } from "../../middleware/auth";
import {
	getNotificationPreferences,
	listNotifications,
	markNotificationsRead,
	updateNotificationPreferences,
} from "./service";

export const notificationsRouter = new Hono<AuthEnv>()
	.get(
		"/",
		rateLimit("READ"),
		requireAuth,
		zValidator("query", notificationQuerySchema),
		async (c) => {
			const session = c.get("session");
			return c.json(await listNotifications(session.user.id, c.req.valid("query")));
		},
	)
	.post(
		"/read",
		rateLimit("WRITE"),
		requireAuth,
		zValidator("json", markReadSchema),
		async (c) => {
			const session = c.get("session");
			return c.json(
				await markNotificationsRead(session.user.id, c.req.valid("json").ids),
			);
		},
	)
	.get("/preferences", rateLimit("READ"), requireAuth, async (c) => {
		const session = c.get("session");
		return c.json(await getNotificationPreferences(session.user.id));
	})
	.put(
		"/preferences",
		rateLimit("WRITE"),
		requireAuth,
		zValidator("json", notificationPreferenceSchema),
		async (c) => {
			const session = c.get("session");
			return c.json(
				await updateNotificationPreferences(
					session.user.id,
					c.req.valid("json"),
				),
			);
		},
	);
