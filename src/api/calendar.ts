import { ApiError, request } from "@/api/request";
import type { TNextGrandPrix } from "@/types/calendar";
import { nextGrandPrixSchema } from "@/types/schemas/calendar";

// Null when no Grand Prix is to come, until the next season's calendar is out
export async function getNextGrandPrix(): Promise<TNextGrandPrix | null> {
	try {
		return await request("/calendar/next", nextGrandPrixSchema);
	} catch (error) {
		if (error instanceof ApiError && error.status === 404) return null;

		throw error;
	}
}
