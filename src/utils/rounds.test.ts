import { describe, expect, it } from "vitest";

import type { TDriversChampionship } from "@/types/standing";
import {
	CHART_SURFACES,
	findLastRaced,
	formatGap,
	listDriverLines,
	listPointTicks,
	listRoundTicks,
	spreadLabels,
	toReadableColor,
} from "@/utils/rounds";

// WCAG 2's relative luminance and contrast ratio, from their definitions
function luminance(color: string): number {
	const [red, green, blue] = [1, 3, 5].map((start) => {
		const value = parseInt(color.slice(start, start + 2), 16) / 255;

		return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
	});

	return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

function contrast(color: string, surface: string): number {
	const [lighter, darker] = [luminance(color), luminance(surface)].sort((a, b) => b - a);

	return (lighter + 0.05) / (darker + 0.05);
}

describe("contrast, the measure the tests read colours with", () => {
	it("matches WCAG's known ratios", () => {
		expect(contrast("#000000", "#ffffff")).toBeCloseTo(21);
		// The lightest grey that still passes AA on white
		expect(contrast("#767676", "#ffffff")).toBeCloseTo(4.54, 2);
	});
});

describe("toReadableColor", () => {
	it("leaves a team colour that already stands out as it is", () => {
		// Ferrari's red on the light surface
		expect(toReadableColor("#E8002D", CHART_SURFACES.light)).toMatch(/^#e8002d$/i);
	});

	it("darkens a colour too light for the light surface until it stands out", () => {
		// Mercedes' teal
		const readable = toReadableColor("#27F4D2", CHART_SURFACES.light);

		expect(contrast("#27F4D2", CHART_SURFACES.light)).toBeLessThan(3);
		expect(contrast(readable, CHART_SURFACES.light)).toBeGreaterThanOrEqual(3);
		expect(luminance(readable)).toBeLessThan(luminance("#27F4D2"));
	});

	it("lightens a colour too dark for the dark surface until it stands out", () => {
		// A navy darker than any team colour today, which all stand out on the dark surface
		const readable = toReadableColor("#00005A", CHART_SURFACES.dark);

		expect(contrast("#00005A", CHART_SURFACES.dark)).toBeLessThan(3);
		expect(contrast(readable, CHART_SURFACES.dark)).toBeGreaterThanOrEqual(3);
		expect(luminance(readable)).toBeGreaterThan(luminance("#00005A"));
	});

	it("goes no further than it needs to", () => {
		const readable = toReadableColor("#27F4D2", CHART_SURFACES.light);

		expect(contrast(readable, CHART_SURFACES.light)).toBeLessThan(4);
	});
});

describe("listRoundTicks", () => {
	it("labels every round when they are wide enough", () => {
		expect(listRoundTicks(24, 30, 24)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23]);
	});

	it("labels the first round, then every round on the smallest step leaving room for a label", () => {
		expect(listRoundTicks(24, 10, 24)).toEqual([0, 3, 6, 9, 12, 15, 18, 21]);
	});

	it("labels every tenth round at most", () => {
		expect(listRoundTicks(24, 1, 24)).toEqual([0, 10, 20]);
	});
});

describe("listPointTicks", () => {
	it("tops the axis with the first round step above the leader's points", () => {
		// Max Verstappen's 575 points in 2023
		expect(listPointTicks(575, 6)).toEqual([0, 100, 200, 300, 400, 500, 600]);
	});

	it("steps by fractions of a point for the small totals of the 1950s", () => {
		expect(listPointTicks(8.5, 4)).toEqual([0, 2.5, 5, 7.5, 10]);
	});

	it("steps by a fifth of a point for a single point, without the float's leftovers", () => {
		expect(listPointTicks(1, 5)).toEqual([0, 0.2, 0.4, 0.6, 0.8, 1]);
	});

	it("keeps a single tick when no one has scored", () => {
		expect(listPointTicks(0, 5)).toEqual([0]);
	});
});

describe("spreadLabels", () => {
	it("pushes apart the labels too close to each other, in their order", () => {
		expect(spreadLabels([102, 100, 300], 12, 0, 400)).toEqual([112, 100, 300]);
	});

	it("brings labels pushed past the bottom back up together", () => {
		expect(spreadLabels([395, 398], 12, 0, 400)).toEqual([388, 400]);
	});

	it("keeps labels below the top", () => {
		expect(spreadLabels([-5, 3], 12, 0, 400)).toEqual([0, 12]);
	});
});

describe("findLastRaced", () => {
	const afterRound = { position: 1, points: 25 };

	it("finds the last round a line reaches", () => {
		expect(findLastRaced([afterRound, afterRound, null, null])).toBe(1);
	});

	it("tells a line that reaches no round", () => {
		expect(findLastRaced([null, null])).toBe(-1);
		expect(findLastRaced([])).toBe(-1);
	});
});

describe("formatGap", () => {
	it("writes the leader of the round as such", () => {
		expect(formatGap(575, 575)).toBe("Leader");
	});

	it("writes how far behind the leader, fractions of a point included", () => {
		expect(formatGap(290, 575)).toBe("−285");
		expect(formatGap(9.5, 30)).toBe("−20.5");
		expect(formatGap(29.7, 30)).toBe("−0.3");
	});
});

describe("listDriverLines", () => {
	function driverStanding(lastName: string, slug: string, team: { name: string; slug: string | null; color: string | null }): TDriversChampionship["standings"][number] {
		return {
			position: 1,
			points: 0,
			wins: 0,
			isExcluded: false,
			isTitle: false,
			afterRounds: [],
			raceResults: [],
			driver: { firstName: "", lastName, slug, avatar: "", avatarCredit: null },
			team,
		};
	}

	const mclaren = { name: "McLaren", slug: "mclaren", color: "FF8000" };
	const redBull = { name: "Red Bull", slug: "red-bull", color: "3671C6" };
	// A team Formulix does not follow, whose colour it does not know
	const connaught = { name: "Connaught", slug: null, color: null };
	const kurtis = { name: "Kurtis Kraft", slug: null, color: null };

	it("gives a Teammate the next dash of their team's colour, whatever their place in the standings", () => {
		const lines = listDriverLines({
			season: 2025,
			isFinal: true,
			seasons: [2025],
			rounds: [],
			standings: [
				driverStanding("Norris", "lando-norris", mclaren),
				driverStanding("Verstappen", "max-verstappen", redBull),
				driverStanding("Piastri", "oscar-piastri", mclaren),
			],
		});

		expect(lines.map(({ label, color, dash, team }) => ({ label, color, dash, team }))).toEqual([
			{ label: "Norris", color: "#FF8000", dash: "solid", team: "mclaren" },
			{ label: "Verstappen", color: "#3671C6", dash: "solid", team: "red-bull" },
			{ label: "Piastri", color: "#FF8000", dash: "dashed", team: "mclaren" },
		]);
	});

	it("tells apart the teams without a colour, each going by its name", () => {
		const lines = listDriverLines({
			season: 1955,
			isFinal: true,
			seasons: [1955],
			rounds: [],
			standings: [
				driverStanding("Fitch", "john-fitch", connaught),
				driverStanding("Sweikert", "bob-sweikert", kurtis),
			],
		});

		expect(lines.map(({ dash, team }) => ({ dash, team }))).toEqual([
			{ dash: "solid", team: "Connaught" },
			{ dash: "dashed", team: "Kurtis Kraft" },
		]);
	});
});
