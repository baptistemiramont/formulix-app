import { z } from "zod";

import { request } from "@/api/request";
import { teamDetailedSchema, teamSchema } from "@/types/schemas/team";
import type { TTeam, TTeamDetailed } from "@/types/team";

export async function getTeams(): Promise<TTeam[]> {
	return request("/teams", z.array(teamSchema));
}

export async function getTeam(teamSlug: string): Promise<TTeamDetailed> {
	return request(`/teams/${teamSlug}`, teamDetailedSchema);
}
