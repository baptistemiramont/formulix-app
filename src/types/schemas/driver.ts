import { z } from "zod";

import { driverCareerSchema } from "@/types/schemas/career";
import { avatarCreditSchema } from "@/types/schemas/photoCredit";
import { standingSchema } from "@/types/schemas/standing";
import { driverWinsAndPolesSchema } from "@/types/schemas/winsAndPoles";

export const driverSchema = z.object({
	id: z.number(),
	firstName: z.string(),
	lastName: z.string(),
	slug: z.string(),
	avatar: z.string(),
	avatarCredit: avatarCreditSchema,
	country: z.string(),
	worldChampionshipsTitle: z.number(),
	podiums: z.number(),
	grandPrixParticipation: z.number(),
	currentTeam: z
		.object({
			name: z.string(),
			slug: z.string(),
		})
		.nullable(),
});

export const driverDetailedSchema = z.object({
	id: z.number(),
	firstName: z.string(),
	lastName: z.string(),
	slug: z.string(),
	avatar: z.string(),
	avatarCredit: avatarCreditSchema,
	country: z.string(),
	worldChampionshipsTitle: z.number(),
	podiums: z.number(),
	grandPrixParticipation: z.number(),
	// The number the driver races under today, 1 when the world champion takes it
	raceNumber: z.number().nullable(),
	code: z.string().nullable(),
	dateOfBirth: z.string().nullable(),
	wikipediaUrl: z.string().nullable(),
	teams: z.array(
		z.object({
			id: z.number(),
			isCurrentTeam: z.boolean(),
			name: z.string(),
			slug: z.string(),
			originalTeamSlug: z.string(),
			logo: z.string(),
		})
	),
	standings: z.array(
		standingSchema.extend({
			// In the order the driver raced for them: the season goes with the last one
			teams: z.array(
				z.object({
					name: z.string(),
					slug: z.string().nullable(),
				})
			),
		})
	),
	...driverWinsAndPolesSchema,
	...driverCareerSchema,
	// The Grand Prix wins and Podiums after each GP start, the first at index 0, and the GP start each season began with
	// Empty in an answer kept from before the API gave it
	careerProgression: z
		.object({
			wins: z.array(z.number()),
			podiums: z.array(z.number()),
			seasons: z.array(z.object({ season: z.number(), start: z.number() })),
		})
		.default({ wins: [], podiums: [], seasons: [] }),
	// Season by season and Teammate by Teammate, the latest season first; empty in an answer kept from before the API gave them
	teammateDuels: z
		.array(
			z.object({
				season: z.number(),
				teammate: z.object({
					firstName: z.string(),
					lastName: z.string(),
					slug: z.string(),
				}),
				team: z.object({
					name: z.string(),
					slug: z.string().nullable(),
				}),
				grandsPrix: z.number(),
				race: z.object({ ahead: z.number(), behind: z.number() }),
				grid: z.object({ ahead: z.number(), behind: z.number() }),
				points: z.object({ driver: z.number(), teammate: z.number() }),
			})
		)
		.default([]),
});
