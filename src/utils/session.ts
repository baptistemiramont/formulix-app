// What a tab keeps until it closes: empty when nothing was kept, or when the storage is unavailable
export function getSessionValue(storageKey: string): string {
	try {
		return sessionStorage.getItem(storageKey) ?? "";
	} catch {
		return "";
	}
}

// An empty value is none: nothing to keep
export function setSessionValue(storageKey: string, value: string): void {
	try {
		if (value) {
			sessionStorage.setItem(storageKey, value);
		} else {
			sessionStorage.removeItem(storageKey);
		}
	} catch {
		// Storage unavailable: the value only lasts until the page is left.
	}
}
