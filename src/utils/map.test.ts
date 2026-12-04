import { describe, expect, it } from "vitest";

import { project, spreadSameSpots } from "@/utils/map";

// As the API gives them
const CAESARS_PALACE = { slug: "las-vegas", latitude: 36.1162, longitude: -115.174 };
const LAS_VEGAS_STRIP = { slug: "vegas", latitude: 36.1147, longitude: -115.173 };
const ZELTWEG = { slug: "zeltweg", latitude: 47.2039, longitude: 14.7478 };
const RED_BULL_RING = { slug: "red-bull-ring", latitude: 47.2197, longitude: 14.7647 };
const MONZA = { slug: "monza", latitude: 45.6156, longitude: 9.28111 };

function expectOffset(offset: [number, number] | undefined, [x, y]: [number, number]): void {
	expect(offset?.[0]).toBeCloseTo(x);
	expect(offset?.[1]).toBeCloseTo(y);
}

describe("project", () => {
	it("puts the north of Greenland at the top left and Cape Horn's latitude at the bottom right", () => {
		const [left, top] = project(-180, 80);
		const [right, bottom] = project(180, -57);

		expect(left).toBe(0);
		expect(top).toBeCloseTo(0);
		expect(right).toBe(1000);
		// Miller's y from 80° north down to 57° south, 1000 / 2π units to the radian
		expect(bottom).toBeCloseTo(469.94, 2);
	});

	it("puts the equator where Miller's projection draws it, closer to the top than to the bottom", () => {
		const [x, y] = project(0, 0);

		expect(x).toBe(500);
		expect(y).toBeCloseTo(291.63, 2);
	});
});

describe("spreadSameSpots", () => {
	it("draws the circuits of one spot a few pixels apart, the western one on the left", () => {
		const offsets = spreadSameSpots([CAESARS_PALACE, LAS_VEGAS_STRIP]);

		expectOffset(offsets.get("las-vegas"), [-8, 0]);
		expectOffset(offsets.get("vegas"), [8, 0]);
	});

	it("spreads them the same whatever the order the circuits come in", () => {
		const offsets = spreadSameSpots([LAS_VEGAS_STRIP, CAESARS_PALACE]);

		expectOffset(offsets.get("las-vegas"), [-8, 0]);
		expectOffset(offsets.get("vegas"), [8, 0]);
	});

	it("spreads each spot on its own and leaves a circuit alone on its spot where it is", () => {
		const offsets = spreadSameSpots([ZELTWEG, MONZA, CAESARS_PALACE, RED_BULL_RING, LAS_VEGAS_STRIP]);

		expect([...offsets.keys()].sort()).toEqual(["las-vegas", "red-bull-ring", "vegas", "zeltweg"]);
		expectOffset(offsets.get("zeltweg"), [-8, 0]);
		expectOffset(offsets.get("red-bull-ring"), [8, 0]);
	});
});
