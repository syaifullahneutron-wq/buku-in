import { Hono } from "hono";
import { createChatUIMessageResponse, type UIMessage } from "@repo/ai";
import { env } from "@repo/env";
import { fail } from "../../lib/http";
import { rateLimit } from "../../middleware/rate-limit";
import { requireAuth, type AuthEnv } from "../../middleware/auth";

export const aiRouter = new Hono<AuthEnv>().post(
	"/chat",
	rateLimit("WRITE"),
	requireAuth,
	async (c) => {
		if (!env.AI_GATEWAY_API_KEY) {
			fail(503, "AI Gateway is not configured");
		}

		const body = await c.req.json<{ messages?: unknown }>();
		if (!Array.isArray(body.messages)) {
			fail(400, "messages must be an array");
		}

		return createChatUIMessageResponse({
			messages: body.messages as UIMessage[],
		});
	},
);
