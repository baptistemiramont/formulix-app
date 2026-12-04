import { request } from "@/api/request";
import type { TDriverDetailed } from "@/types/driver";
import { driverDetailedSchema } from "@/types/schemas/driver";

export async function getDriver(driverSlug: string): Promise<TDriverDetailed> {
	return request(`/drivers/${driverSlug}`, driverDetailedSchema);
}
