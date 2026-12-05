import {
	type CSSProperties,
	type FunctionComponent,
	useMemo,
	useState,
} from "react";

import { Icon } from "@iconify/react";

import { css } from "@/../styled-system/css";
import worldMap from "@/assets/world-map.json";
import { CircuitCard } from "@/components/cards/CircuitCard";
import { HapticButton } from "@/components/HapticButton";
import { useMapView } from "@/hooks/useMapView";
import type { TCircuitOnMap } from "@/types/circuit";
import {
	MAP_HEIGHT,
	MAP_WIDTH,
	project,
	spreadSameSpots,
	toPath,
} from "@/utils/map";

type TCircuitsMapProps = {
	circuits: TCircuitOnMap[];
	// The circuits of the previous search, while the next ones are on their way
	isBusy: boolean;
};

// Drawn once, the first time the map shows
const LAND_PATH = toPath(worldMap.land, worldMap.grid, true);
const BORDERS_PATH = toPath(worldMap.borders, worldMap.grid, false);

// How long the map takes to get there, after a tap or a key
// Kept in this file: Panda reads the transitions below only from values written here
const ZOOM_ANIMATION_MS = 300;

const mapStyle = {
	frame: css({
		position: "relative",
		overflow: "hidden",
		"@supports (overflow: clip)": {
			overflow: "clip",
		},
		// Tall on a phone, which shows part of the world at a time; the whole world on a computer
		aspectRatio: "4 / 5",
		backgroundColor: "surface",
		borderTopWidth: "2px",
		borderRightWidth: "2px",
		borderColor: "line",
		borderTopRightRadius: "2xl",
		transition: "var(--default-animation)",
		"&[aria-busy=true]": {
			opacity: 0.5,
		},
		sm: {
			aspectRatio: "1",
		},
		md: {
			aspectRatio: "3 / 2",
		},
		lg: {
			aspectRatio: "var(--world-ratio)",
		},
	}),
	viewport: css({
		position: "absolute",
		inset: 0,
		// Clipped rather than hidden, as the frame: focusing a circuit out of sight must not scroll the map away from its view
		overflow: "hidden",
		"@supports (overflow: clip)": {
			overflow: "clip",
		},
		// The circuit chosen rises over the others, never over the legend, the zoom or its card
		isolation: "isolate",
		cursor: "grab",
		userSelect: "none",
		WebkitUserSelect: "none",
		touchAction: "pan-y",
		"&[data-zoomed=true]": {
			touchAction: "none",
		},
		"&[data-dragging=true]": {
			cursor: "grabbing",
		},
		_focusVisible: {
			outline: "2px solid token(colors.accentText)",
			outlineOffset: "-2px",
		},
	}),
	stage: css({
		position: "absolute",
		top: 0,
		left: 0,
		transformOrigin: "0 0",
		transform:
			"translate(calc(var(--map-x) * 1px), calc(var(--map-y) * 1px)) scale(var(--map-scale))",
		"[data-animated=true] &": {
			transition: `transform ${ZOOM_ANIMATION_MS}ms ease`,
		},
	}),
	land: css({
		fill: "surfaceMuted",
	}),
	borders: css({
		fill: "none",
		stroke: "line",
		// A hairline whatever the zoom
		strokeWidth: "calc(1px / var(--map-scale))",
		strokeLinejoin: "round",
	}),
	point: css({
		"--point-fill": "token(colors.surface)",
		"--point-inner": "0 0 #0000",
		"--point-outline": "0 0 #0000",
		position: "absolute",
		left: "calc((var(--map-x) + var(--point-x) * var(--map-scale) + var(--spread-x)) * 1px)",
		top: "calc((var(--map-y) + var(--point-y) * var(--map-scale) + var(--spread-y)) * 1px)",
		display: "grid",
		placeItems: "center",
		// Wide enough for a finger, the dot itself smaller
		width: 6,
		height: 6,
		translate: "-50% -50%",
		borderRadius: "full",
		cursor: "pointer",
		WebkitTapHighlightColor: "transparent",
		_before: {
			content: "\"\"",
			width: 2.5,
			height: 2.5,
			backgroundColor: "var(--point-fill)",
			borderRadius: "full",
			// A ring of the sea keeps a dot apart from the land and from the dots under it
			boxShadow:
				"var(--point-inner), 0 0 0 2px token(colors.surface), var(--point-outline)",
			transition: "var(--default-animation)",
		},
		"&[data-active=true]": {
			"--point-fill": "token(colors.accent)",
		},
		"&[data-active=false]": {
			"--point-inner": "inset 0 0 0 2px token(colors.textMuted)",
		},
		"&:hover::before, &:focus-visible::before": {
			transform: "scale(1.4)",
		},
		_focusVisible: {
			outline: "none",
		},
		"&[aria-pressed=true]": {
			"--point-outline": "0 0 0 4px token(colors.text)",
			zIndex: 1,
		},
		"&[aria-pressed=true]::before": {
			transform: "scale(1.4)",
		},
		"[data-animated=true] &": {
			transition: `left ${ZOOM_ANIMATION_MS}ms ease, top ${ZOOM_ANIMATION_MS}ms ease`,
		},
	}),
	legend: css({
		position: "absolute",
		top: 3,
		left: 3,
		display: "flex",
		gap: 3,
		paddingY: 1,
		paddingX: 2,
		color: "textMuted",
		textStyle: "label",
		backgroundColor: "color-mix(in srgb, token(colors.surface) 85%, transparent)",
		borderRadius: "md",
		pointerEvents: "none",
	}),
	legendItem: css({
		display: "flex",
		alignItems: "center",
		gap: 1.5,
		_before: {
			content: "\"\"",
			width: 2.5,
			height: 2.5,
			borderRadius: "full",
		},
		"&[data-active=true]::before": {
			backgroundColor: "accent",
		},
		"&[data-active=false]::before": {
			boxShadow: "inset 0 0 0 2px token(colors.textMuted)",
		},
	}),
	zoom: css({
		position: "absolute",
		top: 3,
		right: 3,
		display: "grid",
		gap: 1,
		padding: 1,
		backgroundColor: "surface",
		borderWidth: "1px",
		borderColor: "line",
		borderRadius: "md",
	}),
	zoomButton: css({
		display: "grid",
		placeItems: "center",
		width: 8,
		height: 8,
		color: "textMuted",
		fontSize: 18,
		borderRadius: "sm",
		cursor: "pointer",
		transition: "var(--default-animation)",
		_hover: {
			color: "text",
			backgroundColor: "surfaceMuted",
		},
		_disabled: {
			opacity: 0.4,
			cursor: "default",
			pointerEvents: "none",
		},
	}),
	dock: css({
		position: "absolute",
		bottom: 3,
		left: 3,
		width: "10.5rem",
		md: {
			width: "13rem",
		},
		lg: {
			width: "15rem",
		},
	}),
	close: css({
		position: "absolute",
		zIndex: 1,
		top: 2,
		right: 2,
		display: "grid",
		placeItems: "center",
		width: 7,
		height: 7,
		color: "textMuted",
		fontSize: 16,
		backgroundColor: "surface",
		borderWidth: "1px",
		borderColor: "line",
		borderRadius: "full",
		cursor: "pointer",
		transition: "var(--default-animation)",
		_hover: {
			color: "text",
		},
	}),
};

// Every circuit kept by the search and filters, a dot on the world: red when active, a ring otherwise
export const CircuitsMap: FunctionComponent<TCircuitsMapProps> = ({
	circuits,
	isBusy,
}) => {
	const [selectedSlug, setSelectedSlug] = useState<string | null>(null);
	const { viewportProps, zoomBounds, zoomIn, zoomOut } = useMapView({
		animationMs: ZOOM_ANIMATION_MS,
		onDismiss: () => setSelectedSlug(null),
	});

	// A circuit the next search leaves out leaves the map with its card
	const selected = circuits.find(({ slug }) => slug === selectedSlug);

	const points = useMemo(() => {
		const spreads = spreadSameSpots(circuits);

		return (
			[...circuits]
				// The active ones over the others
				.sort((a, b) => Number(a.isActive) - Number(b.isActive))
				.map((circuit) => {
					const [x, y] = project(circuit.longitude, circuit.latitude);
					const [spreadX, spreadY] = spreads.get(circuit.slug) ?? [0, 0];

					return { circuit, x, y, spreadX, spreadY };
				})
		);
	}, [circuits]);

	return (
		<div
			aria-busy={isBusy}
			className={mapStyle.frame}
			style={
				{ "--world-ratio": `${MAP_WIDTH} / ${MAP_HEIGHT}` } as CSSProperties
			}
		>
			<div
				{...viewportProps}
				role="group"
				aria-label="World map of the circuits: drag to move it, pinch, scroll or press + and - to zoom"
				tabIndex={0}
				className={mapStyle.viewport}
			>
				<svg
					aria-hidden
					className={mapStyle.stage}
					width={MAP_WIDTH}
					height={MAP_HEIGHT}
					viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
				>
					<path className={mapStyle.land} d={LAND_PATH} />
					<path className={mapStyle.borders} d={BORDERS_PATH} />
				</svg>
				{points.map(({ circuit, x, y, spreadX, spreadY }) => (
					<button
						key={circuit.slug}
						type="button"
						className={mapStyle.point}
						data-active={circuit.isActive}
						aria-pressed={circuit.slug === selectedSlug}
						aria-label={`${circuit.name}, ${circuit.isActive ? "active" : "inactive"}`}
						title={circuit.name}
						style={
							{
								"--point-x": x,
								"--point-y": y,
								"--spread-x": spreadX,
								"--spread-y": spreadY,
							} as CSSProperties
						}
						onClick={(event) => {
							// Not a tap on the map, which would put the card away
							event.stopPropagation();
							setSelectedSlug(circuit.slug);
						}}
					/>
				))}
			</div>
			<ul className={mapStyle.legend}>
				<li className={mapStyle.legendItem} data-active>
					Active
				</li>
				<li className={mapStyle.legendItem} data-active={false}>
					Inactive
				</li>
			</ul>
			<div role="group" aria-label="Zoom" className={mapStyle.zoom}>
				<HapticButton
					type="button"
					aria-label="Zoom in"
					title="Zoom in"
					disabled={zoomBounds.isClosest}
					className={mapStyle.zoomButton}
					onClick={zoomIn}
				>
					<Icon icon="mdi:plus" />
				</HapticButton>
				<HapticButton
					type="button"
					aria-label="Zoom out"
					title="Zoom out"
					disabled={zoomBounds.isFarthest}
					className={mapStyle.zoomButton}
					onClick={zoomOut}
				>
					<Icon icon="mdi:minus" />
				</HapticButton>
			</div>
			{/* Announced as it opens, for those who cannot see it */}
			<div aria-live="polite" className={mapStyle.dock}>
				{selected && (
					<>
						<ul>
							<CircuitCard circuit={selected} />
						</ul>
						<HapticButton
							type="button"
							aria-label="Close the circuit's card"
							title="Close"
							className={mapStyle.close}
							onClick={() => setSelectedSlug(null)}
						>
							<Icon icon="mdi:close" />
						</HapticButton>
					</>
				)}
			</div>
		</div>
	);
};
