import { describe, expect, it } from "vitest";

import type { TDriverStanding } from "@/types/driver";
import {
	formatPosition,
	listDriverBands,
	listPositionTicks,
	listSeasonTicks,
	splitPodium,
	toChampionshipSeason,
} from "@/utils/standings";

// A season of a driver's career, the teams they raced for in their order
function standing(season: number, ...teams: TTeam[]): TDriverStanding {
	return {
		season,
		position: 10,
		points: 0,
		wins: 0,
		isExcluded: false,
		isFinal: true,
		isTitle: false,
		teams,
	};
}

type TTeam = TDriverStanding["teams"][number];

const TORO_ROSSO = { name: "Toro Rosso", slug: "rb" };
const RED_BULL = { name: "Red Bull", slug: "red-bull" };
const ALPHATAURI = { name: "AlphaTauri", slug: "rb" };
const ALPINE = { name: "Alpine F1 Team", slug: "alpine" };
const ASTON_MARTIN = { name: "Aston Martin", slug: "aston-martin" };

describe("listDriverBands", () => {
	// Daniil Kvyat: moved back to Toro Rosso during 2016, off the grid in 2018
	const kvyat = [
		standing(2014, TORO_ROSSO),
		standing(2015, RED_BULL),
		standing(2016, RED_BULL, TORO_ROSSO),
		standing(2017, TORO_ROSSO),
		standing(2019, TORO_ROSSO),
		standing(2020, ALPHATAURI),
	];

	it("gives a season to the team the driver ended it with", () => {
		expect(listDriverBands(kvyat).slice(0, 3)).toEqual([
			{ name: "Toro Rosso", yearOfStart: 2014, yearOfEnd: 2014 },
			{ name: "Red Bull", yearOfStart: 2015, yearOfEnd: 2015 },
			{ name: "Toro Rosso", yearOfStart: 2016, yearOfEnd: 2017 },
		]);
	});

	it("ends a band with a season off the grid, even back with the same team", () => {
		expect(listDriverBands(kvyat).slice(2)).toEqual([
			{ name: "Toro Rosso", yearOfStart: 2016, yearOfEnd: 2017 },
			{ name: "Toro Rosso", yearOfStart: 2019, yearOfEnd: 2019 },
			{ name: "AlphaTauri", yearOfStart: 2020, yearOfEnd: 2020 },
		]);
	});

	// Fernando Alonso's latest seasons
	const alonso = [
		standing(2022, ALPINE),
		standing(2023, ASTON_MARTIN),
		standing(2024, ASTON_MARTIN),
		standing(2025, ASTON_MARTIN),
	];

	it("leaves the band of the driver's Current team open", () => {
		expect(listDriverBands(alonso, "aston-martin").slice(-1)).toEqual([
			{ name: "Aston Martin", yearOfStart: 2023, yearOfEnd: null },
		]);
	});

	it("closes the last band once the driver races for another team", () => {
		expect(listDriverBands(alonso, "alpine").slice(-1)).toEqual([
			{ name: "Aston Martin", yearOfStart: 2023, yearOfEnd: 2025 },
		]);
	});
});

describe("listSeasonTicks", () => {
	it("labels every tenth season when seasons are narrow", () => {
		expect(listSeasonTicks(1950, 2026, 4, 40)).toEqual([1950, 1960, 1970, 1980, 1990, 2000, 2010, 2020]);
	});

	it("labels seasons on a round step, from the first one past the start", () => {
		expect(listSeasonTicks(2019, 2026, 30, 40)).toEqual([2020, 2022, 2024, 2026]);
	});

	it("labels the first season of a span shorter than the step", () => {
		expect(listSeasonTicks(2023, 2024, 4, 40)).toEqual([2023]);
	});
});

describe("listPositionTicks", () => {
	it("labels the first place, then every fifth", () => {
		expect(listPositionTicks(22)).toEqual([1, 5, 10, 15, 20]);
	});

	it("labels only the first place when the last one is above the fifth", () => {
		expect(listPositionTicks(4)).toEqual([1]);
	});
});

describe("splitPodium", () => {
	it("puts the first three on the podium and the others in the list", () => {
		const standings = [1, 2, 3, 4, 5].map((position) => ({ position }));

		expect(splitPodium(standings)).toEqual([
			[{ position: 1 }, { position: 2 }, { position: 3 }],
			[{ position: 4 }, { position: 5 }],
		]);
	});

	it("leaves an unclassified team off the podium", () => {
		const standings = [{ position: 1 }, { position: 2 }, { position: null }, { position: null }];

		expect(splitPodium(standings)).toEqual([
			[{ position: 1 }, { position: 2 }],
			[{ position: null }, { position: null }],
		]);
	});
});

describe("formatPosition", () => {
	it("writes a place, an unclassified driver and an excluded one", () => {
		expect(formatPosition({ position: 1, isExcluded: false })).toBe("P1");
		expect(formatPosition({ position: null, isExcluded: false })).toBe("Not classified");
		// Michael Schumacher, disqualified from the 1997 championship
		expect(formatPosition({ position: null, isExcluded: true })).toBe("Excluded");
	});
});

describe("toChampionshipSeason", () => {
	it("reads a season kept for the session", () => {
		expect(toChampionshipSeason("2021")).toBe(2021);
	});

	it("falls back on the Current season for anything else", () => {
		expect(["", "21", "20211", "current"].map(toChampionshipSeason)).toEqual([null, null, null, null]);
	});
});
