import { describe, expect, it } from "vitest";

import { classifyResult, describeResult, formatBirth } from "@/utils/driver";

describe("formatBirth", () => {
	it("gives the age the driver has before their birthday", () => {
		expect(formatBirth("1997-09-30", new Date(2026, 8, 29))).toBe("Born 30 September 1997 (28)");
	});

	it("counts the year from the birthday on", () => {
		expect(formatBirth("1997-09-30", new Date(2026, 8, 30))).toBe("Born 30 September 1997 (29)");
	});

	it("keeps the calendar day of birth behind UTC, where the suite runs", () => {
		expect(formatBirth("1985-01-07", new Date(2026, 11, 4))).toBe("Born 7 January 1985 (41)");
	});
});

describe("classifyResult", () => {
	it("tells a Grand Prix win, a Podium, a finish in the points and one without", () => {
		expect(classifyResult({ result: "1", points: 25 })).toBe("win");
		expect(classifyResult({ result: "3", points: 15 })).toBe("podium");
		expect(classifyResult({ result: "7", points: 6 })).toBe("points");
		expect(classifyResult({ result: "12", points: 0 })).toBe("finished");
	});

	it("shows a car still running but not classified as it shows a Retirement", () => {
		expect(classifyResult({ result: "R", points: 0 })).toBe("retired");
		expect(classifyResult({ result: "N", points: 0 })).toBe("retired");
	});

	it("puts an exclusion with the disqualifications", () => {
		expect(classifyResult({ result: "D", points: 0 })).toBe("disqualified");
		expect(classifyResult({ result: "E", points: 0 })).toBe("disqualified");
	});

	it("tells a withdrawal and a failure to qualify as no GP start", () => {
		expect(classifyResult({ result: "W", points: 0 })).toBe("notStarted");
		expect(classifyResult({ result: "F", points: 0 })).toBe("notStarted");
	});
});

describe("describeResult", () => {
	it("writes a place with its ordinal suffix", () => {
		expect(["1", "2", "3", "4", "21", "22", "23"].map(describeResult)).toEqual([
			"1st place",
			"2nd place",
			"3rd place",
			"4th place",
			"21st place",
			"22nd place",
			"23rd place",
		]);
	});

	it("writes the eleventh to the thirteenth place with th", () => {
		expect(["11", "12", "13", "111"].map(describeResult)).toEqual([
			"11th place",
			"12th place",
			"13th place",
			"111th place",
		]);
	});

	it("writes a Race result without a place in full", () => {
		expect(describeResult("R")).toBe("Retired");
		expect(describeResult("W")).toBe("Did not start");
	});

	it("leaves a result it does not know as it comes", () => {
		expect(describeResult("X")).toBe("X");
	});
});
