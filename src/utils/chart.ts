// A reading kept on the chart, whatever the pointer or the key points past its ends
export function clampReading(
	value: number,
	first: number,
	last: number
): number {
	return Math.min(last, Math.max(first, value));
}

// Where a key moves the reading along the chart's axis
export function moveReading(
	key: string,
	reading: number | null,
	first: number,
	last: number
): number | undefined {
	const moves: Record<string, (value: number) => number> = {
		ArrowLeft: (value) => value - 1,
		ArrowRight: (value) => value + 1,
		Home: () => first,
		End: () => last,
	};
	const move = moves[key];

	return move && clampReading(move(reading ?? last), first, last);
}

// Room between the reading and its tooltip
const TOOLTIP_GAP = 12;

// The tooltip opens away from the nearest edge
export function placeTooltip(
	x: number,
	width: number
): { left: number } | { right: number } {
	return x > width / 2
		? { right: width - x + TOOLTIP_GAP }
		: { left: x + TOOLTIP_GAP };
}
