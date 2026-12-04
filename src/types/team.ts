import type { z } from "zod";

import type { teamDetailedSchema, teamSchema } from "@/types/schemas/team";

export type TTeam = z.infer<typeof teamSchema>;

export type TTeamDetailed = z.infer<typeof teamDetailedSchema>;
