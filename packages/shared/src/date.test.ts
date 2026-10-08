import { describe, expect, it } from "vitest";
import {
	convertDateToFullYear,
	formatDateToMonthDayYear,
	getAllDaysBetweenTwoDates,
} from "./date";

describe("formatDateToMonthDayYear", () => {
	it("formats a date as month day, year", () => {
		expect(formatDateToMonthDayYear(new Date("2024-01-15T12:00:00Z"))).toMatch(
			/Jan \d{1,2}(st|nd|rd|th), 2024/,
		);
	});
});

describe("convertDateToFullYear", () => {
	it("formats a date as yyyy-MM-dd", () => {
		expect(convertDateToFullYear(new Date("2024-03-05T12:00:00Z"))).toBe(
			"2024-03-05",
		);
	});
});

describe("getAllDaysBetweenTwoDates", () => {
	it("returns each day in the inclusive range", () => {
		const days = getAllDaysBetweenTwoDates(
			new Date("2024-01-01T12:00:00Z"),
			new Date("2024-01-03T12:00:00Z"),
		);
		expect(days).toHaveLength(3);
	});
});
