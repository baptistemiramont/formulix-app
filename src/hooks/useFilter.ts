import { useState } from "react";

import { getSessionValue, setSessionValue } from "@/utils/session";

// Kept for the session: coming back to the list finds the filter again, opening the app anew starts without it
export const useFilter = (
	storageKey: string
): [string, (filter: string) => void] => {
	const [filter, setFilterState] = useState(() =>
		getSessionValue(storageKey)
	);

	function setFilter(nextFilter: string): void {
		setSessionValue(storageKey, nextFilter);
		setFilterState(nextFilter);
	}

	return [filter, setFilter];
};
