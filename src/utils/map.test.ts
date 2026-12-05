import { describe, expect, it } from "vitest";

import {
	getFittedView,
	getZoomBounds,
	MAP_HEIGHT,
	panView,
	pinchView,
	project,
	spreadSameSpots,
	zoomAround,
} from "@/utils/map";

// As the API gives them
const CAESARS_PALACE = { slug: "las-vegas", latitude: 36.1162, longitude: -115.174 };
const LAS_VEGAS_STRIP = { slug: "vegas", latitude: 36.1147, longitude: -115.173 };
const ZELTWEG = { slug: "zeltweg", latitude: 47.2039, longitude: 14.7478 };
const RED_BULL_RING = { slug: "red-bull-ring", latitude: 47.2197, longitude: 14.7647 };
const MONZA = { slug: "monza", latitude: 45.6156, longitude: 9.28111 };

// A frame as wide as the map, which shows the whole world at its own scale, the sea cut evenly above and below
const FRAME = { width: 1000, height: 400 };
const WHOLE_WORLD = { scale: 1, x: 0, y: -34.97 };
// Twice as close, Greenwich in the middle of the frame
const ZOOMED_IN = { scale: 2, x: -500, y: -269.94 };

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

describe("getFittedView", () => {
	it("shows the whole world in a frame as wide as the map, the sea cut evenly above and below", () => {
		const view = getFittedView(FRAME);

		expect(view.scale).toBe(1);
		expect(view.x).toBe(0);
		// Half of the 69.94 units the frame leaves out
		expect(view.y).toBeCloseTo(-34.97, 2);
	});

	it("keeps Greenwich in the middle of a frame narrower than the world", () => {
		const view = getFittedView({ width: 200, height: 2 * MAP_HEIGHT });

		expect(view.scale).toBe(2);
		// Greenwich 1000 px into a world 2000 px wide, at the middle of a frame 200 px wide
		expect(view.x).toBe(-900);
		expect(view.y).toBeCloseTo(0);
	});
});

describe("zoomAround", () => {
	it("keeps the point under the pointer where it is", () => {
		// The map's point 500, 234.97 under the pointer, drawn twice as far from the map's corner
		expect(zoomAround(WHOLE_WORLD, 2, { x: 500, y: 200 }, FRAME)).toEqual({ scale: 2, x: -500, y: -269.94 });
	});

	it("zooms no closer than 16 times the whole world", () => {
		expect(zoomAround(WHOLE_WORLD, 100, { x: 500, y: 200 }, FRAME).scale).toBe(16);
	});

	it("zooms no farther than the whole world, which still covers the frame", () => {
		const view = zoomAround(ZOOMED_IN, 1 / 4, { x: 900, y: 200 }, FRAME);

		expect(view.scale).toBe(1);
		expect(view.x).toBe(0);
		expect(view.y).toBeGreaterThanOrEqual(400 - MAP_HEIGHT);
		expect(view.y).toBeLessThanOrEqual(0);
	});
});

describe("panView", () => {
	it("moves the map by the finger's or the key's offset", () => {
		expect(panView(ZOOMED_IN, 100, -50, FRAME)).toEqual({ scale: 2, x: -400, y: -319.94 });
	});

	it("stops where an edge of the world meets the edge of the frame", () => {
		expect(panView(ZOOMED_IN, 800, 0, FRAME).x).toBe(0);
		// The world 2000 px wide, its east edge on the frame's right
		expect(panView(ZOOMED_IN, -800, 0, FRAME).x).toBe(-1000);
	});
});

describe("pinchView", () => {
	it("zooms as the fingers spread, the point between them staying between them", () => {
		const view = pinchView(
			WHOLE_WORLD,
			[
				{ x: 400, y: 200 },
				{ x: 600, y: 200 },
			],
			[
				{ x: 300, y: 200 },
				{ x: 700, y: 200 },
			],
			FRAME
		);

		expect(view).toEqual({ scale: 2, x: -500, y: -269.94 });
	});

	it("moves the map with the fingers moving together", () => {
		const view = pinchView(
			ZOOMED_IN,
			[
				{ x: 400, y: 200 },
				{ x: 600, y: 200 },
			],
			[
				{ x: 450, y: 250 },
				{ x: 650, y: 250 },
			],
			FRAME
		);

		expect(view).toEqual({ scale: 2, x: -450, y: -219.94 });
	});
});

describe("getZoomBounds", () => {
	it("tells the whole world is the farthest zoom", () => {
		expect(getZoomBounds(WHOLE_WORLD, FRAME)).toEqual({ isFarthest: true, isClosest: false });
	});

	it("tells 16 times the whole world is the closest", () => {
		expect(getZoomBounds({ scale: 16, x: 0, y: 0 }, FRAME)).toEqual({ isFarthest: false, isClosest: true });
	});

	it("takes a view a hair from a bound for the bound", () => {
		expect(getZoomBounds({ scale: 1.0005, x: 0, y: 0 }, FRAME).isFarthest).toBe(true);
		expect(getZoomBounds({ scale: 15.99, x: 0, y: 0 }, FRAME).isClosest).toBe(true);
	});

	it("leaves room both ways in between", () => {
		expect(getZoomBounds({ scale: 4, x: 0, y: 0 }, FRAME)).toEqual({ isFarthest: false, isClosest: false });
	});
});
