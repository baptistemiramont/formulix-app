import { request } from "@/api/request";
import {
	constructorsChampionshipSchema,
	driversChampionshipSchema,
} from "@/types/schemas/standing";
import type {
	TConstructorsChampionship,
	TDriversChampionship,
} from "@/types/standing";

// Without a season, the API answers with the current one
function toSeasonQuery(season: number | null): string {
	return season === null ? "" : `?season=${season}`;
}

export async function getDriversChampionship(
	season: number | null
): Promise<TDriversChampionship> {
	return request(
		`/standings/drivers${toSeasonQuery(season)}`,
		driversChampionshipSchema
	);
}

export async function getConstructorsChampionship(
	season: number | null
): Promise<TConstructorsChampionship> {
	return request(
		`/standings/teams${toSeasonQuery(season)}`,
		constructorsChampionshipSchema
	);
}
