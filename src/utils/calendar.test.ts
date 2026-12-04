import { describe, expect, it } from "vitest";

import { formatRaceDay, splitCountdown } from "@/utils/calendar";

describe("splitCountdown", () => {
	it("splits the time left into days, hours, minutes and whole seconds", () => {
		// 3 days, 4 hours, 5 minutes and 6.999 seconds
		expect(splitCountdown(273_906_999)).toEqual({ days: 3, hours: 4, minutes: 5, seconds: 6 });
	});

	it("carries a full day over to the days", () => {
		expect(splitCountdown(86_400_000)).toEqual({ days: 1, hours: 0, minutes: 0, seconds: 0 });
	});

	it("stops at zero once the lights have gone out", () => {
		expect(splitCountdown(-5_000)).toEqual({ days: 0, hours: 0, minutes: 0, seconds: 0 });
	});
});

describe("formatRaceDay", () => {
	it("keeps the race day's calendar day behind UTC, where the suite runs", () => {
		expect(formatRaceDay("2026-12-06")).toBe("Sunday 6 December");
	});
});
