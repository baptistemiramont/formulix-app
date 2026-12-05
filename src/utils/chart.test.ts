import { describe, expect, it } from "vitest";

import { moveReading, placeTooltip } from "@/utils/chart";

describe("moveReading", () => {
	// Lewis Hamilton's seasons, as his chart reads them
	const [first, last] = [2007, 2025];

	it("steps one season back or forth with the arrows", () => {
		expect(moveReading("ArrowLeft", 2014, first, last)).toBe(2013);
		expect(moveReading("ArrowRight", 2014, first, last)).toBe(2015);
	});

	it("stays on the first and the last season past the ends", () => {
		expect(moveReading("ArrowLeft", 2007, first, last)).toBe(2007);
		expect(moveReading("ArrowRight", 2025, first, last)).toBe(2025);
	});

	it("jumps to the first season with Home and to the last with End", () => {
		expect(moveReading("Home", 2014, first, last)).toBe(2007);
		expect(moveReading("End", 2014, first, last)).toBe(2025);
	});

	it("moves from the last season when none is read yet", () => {
		expect(moveReading("ArrowLeft", null, first, last)).toBe(2024);
	});

	it("leaves any other key to the page", () => {
		expect(moveReading("Tab", 2014, first, last)).toBeUndefined();
	});
});

describe("placeTooltip", () => {
	it("opens the tooltip on the right of a reading in the left half of the chart", () => {
		expect(placeTooltip(100, 600)).toEqual({ left: 112 });
	});

	it("opens it on the left of a reading in the right half, away from the edge", () => {
		expect(placeTooltip(500, 600)).toEqual({ right: 112 });
	});
});
