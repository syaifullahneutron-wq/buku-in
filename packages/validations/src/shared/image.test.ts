import { describe, expect, it } from "vitest";
import { incomeSchema, transactionUpdateSchema } from "../finance/finance";
import { MAX_IMAGE_BYTES, imageDataUrl } from "./image";

const png = "data:image/png;base64,iVBORw0KGgo=";
const jpeg = "data:image/jpeg;base64,/9j/4AAQSkZJRg==";

describe("imageDataUrl", () => {
	it("accepts real PNG and JPEG signatures", () => {
		expect(imageDataUrl.safeParse(png).success).toBe(true);
		expect(imageDataUrl.safeParse(jpeg).success).toBe(true);
	});

	it("rejects javascript:, SVG and other non-image schemes", () => {
		for (const value of [
			"javascript:alert(1)",
			"data:image/svg+xml;base64,PHN2Zz48L3N2Zz4=",
			"data:text/html;base64,PGgxPmhpPC9oMT4=",
			"https://example.com/a.png",
		]) {
			expect(imageDataUrl.safeParse(value).success).toBe(false);
		}
	});

	it("rejects a PNG MIME whose bytes are not a PNG", () => {
		const fake = `data:image/png;base64,${btoa("<script>alert(1)</script>")}`;
		expect(imageDataUrl.safeParse(fake).success).toBe(false);
	});

	it("rejects images over 2 MB", () => {
		const big = `data:image/png;base64,iVBORw0KGgo${"A".repeat(
			Math.ceil((MAX_IMAGE_BYTES * 4) / 3),
		)}`;
		expect(imageDataUrl.safeParse(big).success).toBe(false);
	});

	it("is enforced by the finance schemas", () => {
		const base = { date: "2026-01-01", amount: 1000, method: "CASH" as const };
		expect(incomeSchema.safeParse({ ...base, attachmentUrl: "javascript:x" }).success).toBe(false);
		expect(incomeSchema.safeParse({ ...base, attachmentUrl: png }).success).toBe(true);
		expect(
			transactionUpdateSchema.safeParse({
				reason: "uji",
				expectedUpdatedAt: "x",
				attachmentUrl: "javascript:x",
			}).success,
		).toBe(false);
	});
});
