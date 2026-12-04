import type { ReactNode } from "react";

import { Error } from "@/components/Error";
import { Loader } from "@/components/Loader";
import type { TItemName } from "@/types/list";
import { OFFLINE_MESSAGES } from "@/utils/offline";

type TListResultsProps<T> = {
	// Undefined until they first arrive
	items: T[] | undefined;
	error: Error | null;
	isSearched: boolean;
	itemName: TItemName;
	children: (items: T[]) => ReactNode;
};

// The loader until the items arrive, the error if they do not, a word when none match, and otherwise what the page makes of them
export const ListResults = <T,>({
	items,
	error,
	isSearched,
	itemName,
	children,
}: TListResultsProps<T>): ReactNode => {
	if (!items) {
		return error ? (
			<Error
				message={`Failed to load the ${itemName.other}`}
				offlineMessage={
					isSearched ? OFFLINE_MESSAGES.SEARCH : undefined
				}
			/>
		) : (
			<Loader />
		);
	}

	if (items.length === 0) {
		return <p>No {itemName.other} match the search and filters.</p>;
	}

	return children(items);
};
