import { z } from "zod";

const namedSchema = z.object({
	name: z.string(),
	// Null for a driver or a team Formulix does not follow
	slug: z.string().nullable(),
});

const wonOrPoleGrandPrixSchema = z.object({
	season: z.number(),
	round: z.number(),
	name: z.string(),
	circuit: z.object({
		name: z.string(),
		slug: z.string(),
		countryCode: z.string().nullable(),
	}),
});

// Null and empty in an answer kept from before the API gave them
const countSchema = z.number().nullable().default(null);

export const driverWinsAndPolesSchema = {
	grandPrixWins: countSchema,
	polePositions: countSchema,
	// The Grands Prix the driver won or started from pole position, the latest first
	winsAndPoles: z
		.array(
			wonOrPoleGrandPrixSchema.extend({
				// The team of their car
				team: namedSchema,
				isWin: z.boolean(),
				isPole: z.boolean(),
			})
		)
		.default([]),
};

export const teamWinsAndPolesSchema = {
	grandPrixWins: countSchema,
	polePositions: countSchema,
	// The Grands Prix the team won or started from pole position, under any of its names, the latest first
	winsAndPoles: z
		.array(
			wonOrPoleGrandPrixSchema.extend({
				// Empty when the team only took the pole position; several for a car shared in the 1950s
				winners: z.array(namedSchema),
				// Null when the team only won
				pole: namedSchema.nullable(),
			})
		)
		.default([]),
};
