import type { TPhotoCredit } from "@/types/photoCredit";

const BIRTH_DATE_FORMAT = new Intl.DateTimeFormat("en-GB", {
	day: "numeric",
	month: "long",
	year: "numeric",
	// The date of birth is a calendar day: read in UTC, it keeps its day whatever the visitor's time zone
	timeZone: "UTC",
});

export function formatBirth(dateOfBirth: string, today = new Date()): string {
	const [year, month, day] = dateOfBirth.split("-").map(Number);
	const hasHadBirthday =
		today.getMonth() + 1 > month ||
		(today.getMonth() + 1 === month && today.getDate() >= day);
	const age = today.getFullYear() - year - (hasHadBirthday ? 0 : 1);
	const date = BIRTH_DATE_FORMAT.format(
		new Date(Date.UTC(year, month - 1, day))
	);

	return `Born ${date} (${age})`;
}

// A photo taken from Wikipedia fills its frame, where a cutout stands on its team's colour
export function toPortraitType(
	avatarCredit: TPhotoCredit | null
): "photo" | "avatar" {
	return avatarCredit ? "photo" : "avatar";
}

// How race results classify a Grand Prix the driver did not finish at a place, as F1 shortens it and in full
const RESULT_NAMES: Record<string, [string, string]> = {
	R: ["DNF", "Retired"],
	D: ["DSQ", "Disqualified"],
	E: ["EX", "Excluded"],
	N: ["NC", "Not classified"],
	W: ["DNS", "Did not start"],
	F: ["DNQ", "Did not qualify"],
};

function isPlace(result: string): boolean {
	return /^\d+$/.test(result);
}

// A place as "P3", anything else as F1 shortens it: "DNF", "DSQ"
export function formatResult(result: string): string {
	return isPlace(result) ? `P${result}` : (RESULT_NAMES[result]?.[0] ?? result);
}

// The result in full, for a screen reader or a tooltip: "3rd place", "Retired"
export function describeResult(result: string): string {
	if (!isPlace(result)) return RESULT_NAMES[result]?.[1] ?? result;

	const place = Number(result);
	const suffix =
		place % 100 >= 11 && place % 100 <= 13
			? "th"
			: ({ 1: "st", 2: "nd", 3: "rd" } as Record<number, string>)[
					place % 10
				] ?? "th";

	return `${place}${suffix} place`;
}

export function isPodiumResult(result: string): boolean {
	return isPlace(result) && Number(result) <= 3;
}

// The highest place and how many times: "P6 ×2"
export function formatBestFinish({
	position,
	count,
}: {
	position: number;
	count: number;
}): string {
	return `P${position} ×${count}`;
}

// How a Race result shows in a season's results: a colour for each
export type TResultCategory =
	| "win"
	| "podium"
	| "points"
	| "finished"
	| "retired"
	| "disqualified"
	| "notStarted";

export function classifyResult({
	result,
	points,
}: {
	result: string;
	points: number;
}): TResultCategory {
	if (isPlace(result)) {
		if (result === "1") return "win";
		if (isPodiumResult(result)) return "podium";

		return points > 0 ? "points" : "finished";
	}

	// Still running but too far behind to be classified: it ends as a retirement does, without a place
	if (result === "R" || result === "N") return "retired";
	if (result === "D" || result === "E") return "disqualified";

	return "notStarted";
}

// A place alone, where the column says what it is: "3", "DNF"
export function formatShortResult(result: string): string {
	return isPlace(result) ? result : formatResult(result);
}
