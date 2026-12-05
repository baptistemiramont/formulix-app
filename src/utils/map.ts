// The world as the circuits map draws it: Miller's projection, a familiar world whose shapes hold around Europe,
// from the north of Greenland down past Cape Horn
const NORTH_LATITUDE = 80;
const SOUTH_LATITUDE = -57;

// The map's width in its own units, the height following from the projection
export const MAP_WIDTH = 1000;

const UNITS_PER_RADIAN = MAP_WIDTH / (2 * Math.PI);

function toMillerY(latitude: number): number {
	const radians = (latitude * Math.PI) / 180;

	return 1.25 * Math.log(Math.tan(Math.PI / 4 + 0.4 * radians));
}

const TOP = toMillerY(NORTH_LATITUDE);

export const MAP_HEIGHT = (TOP - toMillerY(SOUTH_LATITUDE)) * UNITS_PER_RADIAN;

// Where a point of the globe falls on the map, y growing southwards as in SVG
export function project(longitude: number, latitude: number): [number, number] {
	return [
		((longitude + 180) / 360) * MAP_WIDTH,
		(TOP - toMillerY(latitude)) * UNITS_PER_RADIAN,
	];
}

// Draws the lines scripts/build-world-map.js writes: steps on a grid from one point to the next, the first from 0, 0
export function toPath(
	lines: number[][],
	stepsPerDegree: number,
	isClosed: boolean
): string {
	return lines
		.map((steps) => {
			const points: string[] = [];
			let [longitude, latitude] = [0, 0];

			for (let index = 0; index < steps.length; index += 2) {
				longitude += steps[index];
				latitude += steps[index + 1];

				const [x, y] = project(
					longitude / stepsPerDegree,
					latitude / stepsPerDegree
				);

				points.push(`${x.toFixed(2)} ${y.toFixed(2)}`);
			}

			return `M${points.join("L")}${isClosed ? "Z" : ""}`;
		})
		.join("");
}

// Closer than this, two circuits stay one on the other even at the closest zoom: the two Las Vegas, Zeltweg and the Red Bull Ring
const SAME_SPOT_DEGREES = 0.25;

// How far apart the circuits of one spot are drawn, on screen
const SPREAD_PX = 8;

type TPlace = { slug: string; latitude: number; longitude: number };

// Spreads the circuits of one spot around it, a few pixels apart whatever the zoom: each of them stays within reach
export function spreadSameSpots(
	places: TPlace[]
): Map<string, [number, number]> {
	const spots: TPlace[][] = [];

	for (const place of places) {
		const near = spots.filter((spot) =>
			spot.some(
				(other) =>
					Math.hypot(
						place.longitude - other.longitude,
						place.latitude - other.latitude
					) < SAME_SPOT_DEGREES
			)
		);
		const merged = [place, ...near.flat()];

		near.forEach((spot) => spots.splice(spots.indexOf(spot), 1));
		spots.push(merged);
	}

	const offsets = new Map<string, [number, number]>();

	for (const spot of spots) {
		if (spot.length < 2) continue;

		// The same places whatever the order the list comes in: west to east, then north to south
		const ordered = [...spot].sort(
			(a, b) => a.longitude - b.longitude || b.latitude - a.latitude
		);

		ordered.forEach(({ slug }, index) => {
			const angle = Math.PI + (2 * Math.PI * index) / ordered.length;

			offsets.set(slug, [
				Math.cos(angle) * SPREAD_PX,
				Math.sin(angle) * SPREAD_PX,
			]);
		});
	}

	return offsets;
}

// How the frame shows the map: the map's units scaled, then moved by x and y pixels
export type TMapView = { scale: number; x: number; y: number };

export type TFrameSize = { width: number; height: number };

export type TZoomBounds = { isFarthest: boolean; isClosest: boolean };

// The world covers the frame at the farthest zoom: no empty band around it
function getMinScale({ width, height }: TFrameSize): number {
	return Math.max(width / MAP_WIDTH, height / MAP_HEIGHT);
}

// The whole world, centred on Greenwich: Europe and Africa in sight on a phone, which only shows part of it
export function getFittedView(size: TFrameSize): TMapView {
	const scale = getMinScale(size);

	return {
		scale,
		x: (size.width - MAP_WIDTH * scale) / 2,
		y: (size.height - MAP_HEIGHT * scale) / 2,
	};
}

export type TFramePoint = { x: number; y: number };

// How much closer than the whole world the map zooms: enough to tell Imola from Mugello on a phone
const MAX_ZOOM = 16;

function clampScale(scale: number, size: TFrameSize): number {
	const minScale = getMinScale(size);

	return Math.min(Math.max(scale, minScale), minScale * MAX_ZOOM);
}

// Kept within the zoom's bounds, the world still covering the frame
function clampView(view: TMapView, size: TFrameSize): TMapView {
	const scale = clampScale(view.scale, size);

	return {
		scale,
		x: Math.min(0, Math.max(size.width - MAP_WIDTH * scale, view.x)),
		y: Math.min(0, Math.max(size.height - MAP_HEIGHT * scale, view.y)),
	};
}

// Zoomed by a factor around a point of the frame, which stays under the finger or the pointer
export function zoomAround(
	view: TMapView,
	factor: number,
	{ x, y }: TFramePoint,
	size: TFrameSize
): TMapView {
	const scale = clampScale(view.scale * factor, size);
	const ratio = scale / view.scale;

	return clampView(
		{ scale, x: x - (x - view.x) * ratio, y: y - (y - view.y) * ratio },
		size
	);
}

// Moved by a finger, the mouse or an arrow key
export function panView(
	view: TMapView,
	dx: number,
	dy: number,
	size: TFrameSize
): TMapView {
	return clampView({ ...view, x: view.x + dx, y: view.y + dy }, size);
}

function getMiddle(a: TFramePoint, b: TFramePoint): TFramePoint {
	return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
}

export function getDistance(a: TFramePoint, b: TFramePoint): number {
	return Math.hypot(a.x - b.x, a.y - b.y);
}

// From the view the fingers started on: the point of the world between them stays between them
export function pinchView(
	view: TMapView,
	[firstStart, secondStart]: [TFramePoint, TFramePoint],
	[first, second]: [TFramePoint, TFramePoint],
	size: TFrameSize
): TMapView {
	const startMiddle = getMiddle(firstStart, secondStart);
	const middle = getMiddle(first, second);
	const startDistance = getDistance(firstStart, secondStart) || 1;
	const scale = clampScale(
		(view.scale * getDistance(first, second)) / startDistance,
		size
	);
	const ratio = scale / view.scale;

	return clampView(
		{
			scale,
			x: middle.x - (startMiddle.x - view.x) * ratio,
			y: middle.y - (startMiddle.y - view.y) * ratio,
		},
		size
	);
}

// Whether the view is as far or as close as the map zooms: a pinch rarely lands right on the bound
export function getZoomBounds(
	{ scale }: TMapView,
	size: TFrameSize
): TZoomBounds {
	const minScale = getMinScale(size);

	return {
		isFarthest: scale <= minScale * 1.001,
		isClosest: scale >= minScale * MAX_ZOOM * 0.999,
	};
}
