import { z } from "zod";

import { send } from "@/api/request";
import type { TListPage, TListQuery } from "@/types/list";
import { listMetaSchema } from "@/types/schemas/list";

export type TListResource = "drivers" | "teams" | "circuits";

// A filter left empty stays out of the query: the API reads it as no filter
// Without any, the address has no query at all, the one the Offline copy files the whole list under
export function toListPath(resource: TListResource, query: TListQuery): string {
	const params = new URLSearchParams(
		Object.entries(query)
			.filter(([, value]) => value !== "")
			.map(([name, value]) => [name, String(value)])
	).toString();

	return params ? `/${resource}?${params}` : `/${resource}`;
}

export async function getListPage<T extends z.ZodTypeAny>(
	resource: TListResource,
	query: TListQuery,
	itemSchema: T
): Promise<TListPage<z.infer<T>>> {
	const response = await send(toListPath(resource, query));

	// The page's items under data, with the count of what the search and filters keep beside them
	return z
		.object({ data: z.array(itemSchema), meta: listMetaSchema })
		.parse(await response.json());
}
