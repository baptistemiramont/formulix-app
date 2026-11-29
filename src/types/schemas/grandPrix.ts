import { z } from "zod";

// A Grand Prix as a driver's or a team's page links it to its circuit
export const circuitGrandPrixSchema = z.object({
	season: z.number(),
	round: z.number(),
	name: z.string(),
	circuit: z.object({
		name: z.string(),
		slug: z.string(),
		countryCode: z.string().nullable(),
	}),
});
