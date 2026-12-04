import { describe, expect, it } from "vitest";

import { listPageNumbers } from "@/utils/pagination";

describe("listPageNumbers", () => {
	it("shows a single page alone", () => {
		expect(listPageNumbers(1, 1)).toEqual([1]);
	});

	it("shows every page when none is far from the current one", () => {
		expect(listPageNumbers(3, 5)).toEqual([1, 2, 3, 4, 5]);
	});

	it("shows the first page, the last one and the current one with its neighbours, a gap between them", () => {
		expect(listPageNumbers(6, 12)).toEqual([1, null, 5, 6, 7, null, 12]);
	});

	it("shows a single page left out rather than a gap taking the same room", () => {
		expect(listPageNumbers(4, 10)).toEqual([1, 2, 3, 4, 5, null, 10]);
	});

	it("keeps to the pages that exist on the first and the last page", () => {
		expect(listPageNumbers(1, 5)).toEqual([1, 2, null, 5]);
		expect(listPageNumbers(12, 12)).toEqual([1, null, 11, 12]);
	});
});
