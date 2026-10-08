import { createMiddleware } from "hono/factory";
import { isRateLimited, type RateLimitType } from "../lib/ratelimit";
import { fail } from "../lib/http";

export function rateLimit(type: RateLimitType) {
	return createMiddleware(async (c, next) => {
		const ip = c.req.header("x-forwarded-for") ?? "unknown";
		if (isRateLimited(ip, type)) {
			fail(429, "Too many requests. Please try again later.");
		}
		await next();
	});
}
