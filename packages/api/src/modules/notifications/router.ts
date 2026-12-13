import { Hono } from "hono";
import {
	markReadSchema,
	notificationPreferenceSchema,
	notificationQuerySchema,
} from "@repo/validations/notifications";
import { zValidator } from "../../lib/validator";
import { rateLimit } from "../../middleware/rate-limit";
import { requireAuth, type AuthEnv } from "../../middleware/auth";
import { shopId } from "../../lib/session";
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
			return c.json(await listNotifications(shopId(session), c.req.valid("query")));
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
				await markNotificationsRead(shopId(session), c.req.valid("json").ids),
			);
		},
	)
	.get("/preferences", rateLimit("READ"), requireAuth, async (c) => {
		const session = c.get("session");
		return c.json(await getNotificationPreferences(shopId(session)));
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
					shopId(session),
					c.req.valid("json"),
				),
			);
		},
	);
