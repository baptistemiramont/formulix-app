import type { z } from "zod";

import type { driverDetailedSchema, driverSchema } from "./schemas/driver";

export type TDriver = z.infer<typeof driverSchema>;

export type TDriverDetailed = z.infer<typeof driverDetailedSchema>;

export type TDriverStanding = TDriverDetailed["standings"][number];
