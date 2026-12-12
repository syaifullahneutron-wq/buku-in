import { describe, expect, it } from "vitest";
import { isRateLimited, RateLimitConfig } from "./ratelimit";

const uniqueIp = (label: string) => `${label}-${Date.now()}-${Math.random()}`;

describe("isRateLimited", () => {
	it("does not spend the WRITE quota on READ traffic", () => {
		const ip = uniqueIp("reader");

		for (let i = 0; i < RateLimitConfig.WRITE.maxRequests + 20; i++) {
			expect(isRateLimited(ip, "READ")).toBe(false);
		}
		expect(isRateLimited(ip, "WRITE")).toBe(false);
	});

	it("blocks WRITE requests once its own quota is reached", () => {
		const ip = uniqueIp("writer");

		for (let i = 0; i < RateLimitConfig.WRITE.maxRequests; i++) {
			expect(isRateLimited(ip, "WRITE")).toBe(false);
		}
		expect(isRateLimited(ip, "WRITE")).toBe(true);
	});

	it("keeps the STRICT quota separate from WRITE", () => {
		const ip = uniqueIp("strict");

		for (let i = 0; i < RateLimitConfig.STRICT.maxRequests; i++) {
			expect(isRateLimited(ip, "STRICT")).toBe(false);
		}
		expect(isRateLimited(ip, "STRICT")).toBe(true);
		expect(isRateLimited(ip, "WRITE")).toBe(false);
	});
});
