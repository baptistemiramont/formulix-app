import { z } from "zod";

import { toListPath } from "@/api/list";
import { request } from "@/api/request";
import type { TCircuitDetailed, TCircuitOnMap } from "@/types/circuit";
import type { TListQuery } from "@/types/list";
import {
	circuitDetailedSchema,
	circuitOnMapSchema,
} from "@/types/schemas/circuit";

// Without a page, the API answers every circuit the search and filters keep: the map shows them all at once
export async function getCircuitsOnMap(
	query: TListQuery
): Promise<TCircuitOnMap[]> {
	return request(toListPath("circuits", query), z.array(circuitOnMapSchema));
}

export async function getCircuit(
	circuitSlug: string
): Promise<TCircuitDetailed> {
	return request(`/circuits/${circuitSlug}`, circuitDetailedSchema);
}
