import { useState } from "react";

import type { UseQueryResult } from "@tanstack/react-query";
import type { z } from "zod";

import type { TListResource } from "@/api/list";
import { useListPage } from "@/hooks/useListPage";
import { useSearchQuery } from "@/hooks/useSearchQuery";
import type { TListPage, TListQuery } from "@/types/list";
import { getSessionValue, setSessionValue } from "@/utils/session";

export type TList<TItem, TName extends string> = {
	search: string;
	setSearch: (search: string) => void;
	filters: Record<TName, string>;
	setFilter: (name: TName, value: string) => void;
	// Something typed or chosen, which the panel offers to clear
	isFiltered: boolean;
	clear: () => void;
	// The search once typing pauses, and the filters, as the API reads them
	query: TListQuery;
	// Offline, the answer to a search or a filter may not be in the Offline copy
	isSearched: boolean;
	setPage: (page: number) => void;
	result: UseQueryResult<TListPage<TItem>, Error>;
};

// The keys the lists have always been kept under: a session open since keeps its search and filters
function toStorageKey(resource: TListResource, name: string): string {
	return `formulix-${resource}-${name}`;
}

// A list's search, filters and page, kept for the session, and the page of items they ask the API for
// Another search or filter makes another list: it starts from its first page
export const useList = <T extends z.ZodTypeAny, TName extends string>(
	resource: TListResource,
	itemSchema: T,
	filterNames: readonly TName[]
): TList<z.infer<T>, TName> => {
	const names = ["search", "page", ...filterNames];
	const [stored, setStored] = useState<Record<string, string>>(() =>
		Object.fromEntries(
			names.map((name) => [
				name,
				getSessionValue(toStorageKey(resource, name)),
			])
		)
	);

	function store(changes: Record<string, string>): void {
		Object.entries(changes).forEach(([name, value]) =>
			setSessionValue(toStorageKey(resource, name), value)
		);
		setStored((current) => ({ ...current, ...changes }));
	}

	const searchQuery = useSearchQuery(stored.search);
	const filters = Object.fromEntries(
		filterNames.map((name) => [name, stored[name]])
	) as Record<TName, string>;
	const query = { search: searchQuery, ...filters };
	const page = Math.max(1, Math.floor(Number(stored.page)) || 1);
	const result = useListPage(resource, { page, ...query }, itemSchema);

	return {
		search: stored.search,
		setSearch: (search) => store({ search, page: "" }),
		filters,
		setFilter: (name, value) => store({ [name]: value, page: "" }),
		isFiltered: [stored.search, ...Object.values<string>(filters)].some(
			Boolean
		),
		clear: () => store(Object.fromEntries(names.map((name) => [name, ""]))),
		query,
		isSearched: Object.values(query).some(Boolean),
		// The first page is the list as it opens: nothing to keep
		setPage: (nextPage) =>
			store({ page: nextPage > 1 ? String(nextPage) : "" }),
		result,
	};
};
