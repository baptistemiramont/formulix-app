import {
	type FunctionComponent,
	type PointerEvent,
	type ReactNode,
	useState,
} from "react";

import { css } from "@/../styled-system/css";

export type TLineSeries = {
	key: string;
	label: string;
	// A colour as a style value, the theme's variables included
	color: string;
	// A value for each point of the x axis, null where the series has none
	values: (number | null)[];
};

type TLineChartProps = {
	caption: string;
	series: TLineSeries[];
	// How many points the x axis holds, from index 0
	length: number;
	// The points the x axis names, by index, with their label
	xTicks: { index: number; label: string }[];
	// The highest value the y axis shows, 0 being the lowest
	yMax: number;
	yTicks: number[];
	// Positions read downwards: 1 at the top
	isInverted?: boolean;
	// What the point under the pointer is, such as "GP start 150" or a season
	describePoint: (index: number) => ReactNode;
	formatValue?: (value: number) => string;
};

const HEIGHT = 100;

const chartStyle = {
	container: css({
		display: "grid",
		gap: 3,
	}),
	caption: css({
		color: "textMuted",
		textStyle: "label",
	}),
	frame: css({
		display: "grid",
		gridTemplateColumns: "auto minmax(0, 1fr)",
		columnGap: 2,
	}),
	yAxis: css({
		position: "relative",
		minWidth: 6,
		color: "textMuted",
		fontSize: "xs",
		textAlign: "right",
	}),
	yTick: css({
		position: "absolute",
		right: 0,
		transform: "translateY(-50%)",
	}),
	plot: css({
		position: "relative",
		height: "200px",
		borderLeftWidth: "1px",
		borderBottomWidth: "1px",
		borderColor: "line",
		touchAction: "pan-y",
		cursor: "crosshair",
		lg: {
			height: "260px",
		},
	}),
	svg: css({
		display: "block",
		width: "full",
		height: "full",
		overflow: "visible",
	}),
	grid: css({
		stroke: "line",
		strokeWidth: "1px",
	}),
	line: css({
		fill: "none",
		strokeWidth: "2.5px",
		strokeLinejoin: "round",
		strokeLinecap: "round",
	}),
	cursor: css({
		position: "absolute",
		top: 0,
		bottom: 0,
		width: "1px",
		backgroundColor: "textMuted",
		pointerEvents: "none",
	}),
	xAxis: css({
		position: "relative",
		height: 5,
		color: "textMuted",
		fontSize: "xs",
	}),
	xTick: css({
		position: "absolute",
		transform: "translateX(-50%)",
		whiteSpace: "nowrap",
	}),
	point: css({
		display: "flex",
		flexWrap: "wrap",
		alignItems: "baseline",
		columnGap: 4,
		rowGap: 1,
		fontSize: "sm",
	}),
	pointLabel: css({
		color: "textMuted",
	}),
	pointValue: css({
		display: "flex",
		alignItems: "center",
		gap: 2,
	}),
	swatch: css({
		width: 3,
		height: 3,
		borderRadius: "2px",
		flexShrink: 0,
	}),
};

// The line through a series' values, broken where it has none
function toLinePath(values: (number | null)[], toY: (value: number) => number): string {
	let path = "";
	let isDrawing = false;

	values.forEach((value, index) => {
		if (value === null) {
			isDrawing = false;
			return;
		}

		path += `${isDrawing ? "L" : "M"}${index},${toY(value)}`;
		isDrawing = true;
	});

	return path;
}

// Lines of a few series over one x axis, the point under the pointer told below them
export const LineChart: FunctionComponent<TLineChartProps> = ({
	caption,
	series,
	length,
	xTicks,
	yMax,
	yTicks,
	isInverted = false,
	describePoint,
	formatValue = String,
}) => {
	const lastIndex = Math.max(length - 1, 1);
	const [pointed, setPointed] = useState(lastIndex);

	if (length < 2 || !series.length) return null;

	const toY = (value: number): number =>
		isInverted ? ((value - 1) / Math.max(yMax - 1, 1)) * HEIGHT : HEIGHT - (value / Math.max(yMax, 1)) * HEIGHT;
	const toPercent = (index: number): string => `${(index / lastIndex) * 100}%`;
	const shownIndex = Math.min(pointed, lastIndex);

	function pointAt(event: PointerEvent<HTMLDivElement>): void {
		const { left, width } = event.currentTarget.getBoundingClientRect();

		setPointed(Math.max(0, Math.min(lastIndex, Math.round(((event.clientX - left) / width) * lastIndex))));
	}

	return (
		<div className={chartStyle.container}>
			<p className={chartStyle.caption}>{caption}</p>
			<div className={chartStyle.frame}>
				<div className={chartStyle.yAxis} aria-hidden="true">
					{yTicks.map((tick) => (
						<span key={tick} className={chartStyle.yTick} style={{ top: `${toY(tick)}%` }}>
							{isInverted ? `P${tick}` : tick}
						</span>
					))}
				</div>
				<div className={chartStyle.plot} onPointerMove={pointAt} onPointerDown={pointAt}>
					<svg
						className={chartStyle.svg}
						viewBox={`0 0 ${lastIndex} ${HEIGHT}`}
						preserveAspectRatio="none"
						role="img"
						aria-label={`${caption}: ${series.map(({ label }) => label).join(" and ")}`}
					>
						{yTicks.map((tick) => (
							<line
								key={tick}
								x1={0}
								x2={lastIndex}
								y1={toY(tick)}
								y2={toY(tick)}
								vectorEffect="non-scaling-stroke"
								className={chartStyle.grid}
							/>
						))}
						{series.map(({ key, color, values }) => (
							<path
								key={key}
								d={toLinePath(values, toY)}
								vectorEffect="non-scaling-stroke"
								className={chartStyle.line}
								style={{ stroke: color }}
							/>
						))}
					</svg>
					<span className={chartStyle.cursor} style={{ left: toPercent(shownIndex) }} />
				</div>
				<span />
				<div className={chartStyle.xAxis} aria-hidden="true">
					{xTicks.map(({ index, label }) => (
						<span key={index} className={chartStyle.xTick} style={{ left: toPercent(index) }}>
							{label}
						</span>
					))}
				</div>
			</div>
			<p className={chartStyle.point} aria-live="polite">
				<span className={chartStyle.pointLabel}>{describePoint(shownIndex)}</span>
				{series.map(({ key, label, color, values }) => (
					<span key={key} className={chartStyle.pointValue}>
						<span className={chartStyle.swatch} style={{ backgroundColor: color }} />
						{label} {values[shownIndex] === null || values[shownIndex] === undefined ? "-" : formatValue(values[shownIndex] as number)}
					</span>
				))}
			</p>
		</div>
	);
};
