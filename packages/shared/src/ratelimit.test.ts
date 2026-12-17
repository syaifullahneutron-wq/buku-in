import { describe, expect, it } from "vitest";
import { createWindowLimiter } from "./ratelimit";

describe("createWindowLimiter", () => {
	it("blocks only after the budget is spent", () => {
		const isLimited = createWindowLimiter(60_000, 3);

		expect(isLimited("me@toko.com")).toBe(false);
		expect(isLimited("me@toko.com")).toBe(false);
		expect(isLimited("me@toko.com")).toBe(false);
		expect(isLimited("me@toko.com")).toBe(true);
	});

	it("gives every key its own budget", () => {
		const isLimited = createWindowLimiter(60_000, 1);

		expect(isLimited("owner@toko.com")).toBe(false);
		expect(isLimited("kasir@toko.com")).toBe(false);
		expect(isLimited("owner@toko.com")).toBe(true);
	});

	it("opens a new window once the old one expires", async () => {
		const isLimited = createWindowLimiter(10, 1);

		expect(isLimited("me@toko.com")).toBe(false);
		expect(isLimited("me@toko.com")).toBe(true);
		await new Promise((resolve) => setTimeout(resolve, 15));
		expect(isLimited("me@toko.com")).toBe(false);
	});
});
