import { z } from "zod";

import { circuitGrandPrixSchema } from "@/types/schemas/grandPrix";

// Null where the driver has none, and in an answer kept from before the API gave them
export const driverCareerSchema = {
	// Since 2004, when race results start giving every fastest lap: null for a driver without a Grand Prix since
	fastestLaps: z.number().nullable().default(null),
	retirements: z.number().nullable().default(null),
	// The highest place at the end of a race, and how many times
	bestFinish: z
		.object({
			position: z.number(),
			count: z.number(),
		})
		.nullable()
		.default(null),
	// Each Grand Prix with its circuit, null until it comes
	firsts: z
		.object({
			start: circuitGrandPrixSchema.nullable(),
			podium: circuitGrandPrixSchema.nullable(),
			win: circuitGrandPrixSchema.nullable(),
			pole: circuitGrandPrixSchema.nullable(),
		})
		.default({ start: null, podium: null, win: null, pole: null }),
	// The latest five Grands Prix, the oldest first, for a driver with a current team only
	recentForm: z
		.array(
			circuitGrandPrixSchema.extend({
				// As race results classify it: a place ("1"), retired ("R"), disqualified ("D")...
				result: z.string(),
			})
		)
		.nullable()
		.default(null),
};
