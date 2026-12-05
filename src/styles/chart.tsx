import { css } from "@/../styled-system/css";

// How StandingsChart and RoundsChart show what useChartReading reads

// The group that takes the focus: a finger resting on the chart reads it, iOS must not select the labels nor open its Copy menu
export const chartGroup = css.raw({
	outline: "none",
	userSelect: "none",
	WebkitUserSelect: "none",
	WebkitTouchCallout: "none",
	_focusVisible: {
		boxShadow: "0 0 0 2px token(colors.accent)",
	},
});

// A swipe across the plot reads it, a swipe down it still scrolls the page
export const chartPlot = css.raw({
	display: "block",
	overflow: "visible",
	touchAction: "pan-y",
});

export const chartCrosshair = css.raw({
	stroke: "textMuted",
	strokeWidth: 1,
});

export const chartTooltip = css.raw({
	position: "absolute",
	zIndex: 1,
	paddingX: 3,
	paddingY: 2,
	backgroundColor: "surface",
	borderWidth: "1px",
	borderColor: "line",
	boxShadow: "0 4px 16px rgba(0, 0, 0, 0.12)",
	pointerEvents: "none",
});

export const chartTooltipLabel = css.raw({
	color: "textMuted",
	textStyle: "label",
	lg: {
		fontSize: "xs",
	},
});
