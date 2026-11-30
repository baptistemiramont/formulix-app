import {
	type FunctionComponent,
	type PointerEvent,
	useState,
} from "react";

import { useNavigate } from "@tanstack/react-router";

import { css } from "@/../styled-system/css";
import { NameLink } from "@/components/NameLink";
import type { TRecords } from "@/types/record";
import { ROUTES } from "@/utils/constants";
import { toTeamColor } from "@/utils/team";

type TSharesOfWins = TRecords["sharesOfWins"];

// Formulix only knows the colour of the teams on today's grid: the others share a grey
const UNKNOWN_COLOR = "8C8C8C";
// Distinct from the colours of today's teams, for the teams that won the most without one
const FALLBACK_COLORS = ["#D4A72C", "#7E57C2", "#2E9E5B", "#C2185B"];
// Set as a style, where the theme's variables apply, light or dark
const OTHERS_COLOR = "color-mix(in srgb, var(--colors-text-muted) 35%, var(--colors-surface))";
const HEIGHT = 100;
const DECADE = 10;

const chartStyle = {
	container: css({
		display: "grid",
		gap: 3,
	}),
	caption: css({
		color: "textMuted",
		textStyle: "label",
	}),
	plot: css({
		position: "relative",
		height: "220px",
		lg: {
			height: "300px",
		},
		touchAction: "pan-y",
		cursor: "crosshair",
	}),
	svg: css({
		display: "block",
		width: "full",
		height: "full",
	}),
	area: css({
		stroke: "surface",
		strokeWidth: "1px",
		transition: "opacity 0.15s ease",
	}),
	cursor: css({
		position: "absolute",
		top: 0,
		bottom: 0,
		width: "2px",
		backgroundColor: "text",
		pointerEvents: "none",
		transform: "translateX(-50%)",
	}),
	axis: css({
		position: "relative",
		height: 5,
		color: "textMuted",
		fontSize: "xs",
	}),
	decade: css({
		position: "absolute",
		transform: "translateX(-50%)",
	}),
	season: css({
		display: "flex",
		flexWrap: "wrap",
		alignItems: "baseline",
		columnGap: 4,
		rowGap: 1,
		fontSize: "sm",
	}),
	seasonYear: css({
		textStyle: "figure",
		fontSize: "lg",
	}),
	legend: css({
		display: "flex",
		flexWrap: "wrap",
		columnGap: 4,
		rowGap: 2,
		fontSize: "sm",
	}),
	legendItem: css({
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

// Each named team's colour: its own, or one of the fallbacks in turn when Formulix does not know it
function listColors(teams: TSharesOfWins["teams"]): string[] {
	let fallback = 0;

	return teams.map(({ color }) =>
		color.toUpperCase() === UNKNOWN_COLOR
			? FALLBACK_COLORS[fallback++ % FALLBACK_COLORS.length]
			: toTeamColor(color)
	);
}

// The top and bottom of each band, as shares from 0 to 100, season by season: the named teams from the top, the others at the bottom
function stackShares(seasons: TSharesOfWins["seasons"]): number[][] {
	return seasons.map(({ grandsPrix, wins, others }) => {
		const shares = [...wins, others].map((count) => (grandsPrix ? (count / grandsPrix) * HEIGHT : 0));
		const edges = [0];

		for (const share of shares) edges.push(edges[edges.length - 1] + share);

		return edges;
	});
}

// A band between two edges, from the first season to the last and back
function toAreaPath(edges: number[][], band: number): string {
	const top = edges.map((seasonEdges, index) => `${index},${seasonEdges[band]}`);
	const bottom = edges
		.map((seasonEdges, index) => `${index},${seasonEdges[band + 1]}`)
		.reverse();

	return `M${top.join("L")}L${bottom.join("L")}Z`;
}

// Each team's share of the Grands Prix won, season by season since 1950, stacked to 100%
export const SharesOfWinsChart: FunctionComponent<{
	sharesOfWins: TSharesOfWins;
}> = ({ sharesOfWins: { teams, seasons } }) => {
	const navigate = useNavigate();
	const [selected, setSelected] = useState(seasons.length - 1);
	const [hovered, setHovered] = useState<number | null>(null);

	if (!teams.length || seasons.length < 2) return null;

	const colors = listColors(teams);
	const edges = stackShares(seasons);
	const lastIndex = seasons.length - 1;
	const shown = seasons[Math.min(selected, lastIndex)];
	const firstSeason = seasons[0].season;
	const decades = seasons.filter(({ season }) => season % DECADE === 0);
	const toLeft = (index: number): string => `${(index / lastIndex) * 100}%`;

	function selectSeason(event: PointerEvent<HTMLDivElement>): void {
		const { left, width } = event.currentTarget.getBoundingClientRect();

		setSelected(Math.round(((event.clientX - left) / width) * lastIndex));
	}

	const shownTeams = teams
		.map((team, index) => ({ ...team, color: colors[index], count: shown.wins[index] }))
		.filter(({ count }) => count > 0)
		.sort((a, b) => b.count - a.count);

	return (
		<div className={chartStyle.container}>
			<p className={chartStyle.caption}>Share of Grand Prix wins by season</p>
			<div
				className={chartStyle.plot}
				onPointerMove={selectSeason}
				onPointerDown={selectSeason}
			>
				<svg
					className={chartStyle.svg}
					viewBox={`0 0 ${lastIndex} ${HEIGHT}`}
					preserveAspectRatio="none"
					role="img"
					aria-label={`Share of Grand Prix wins of ${teams.map(({ name }) => name).join(", ")} and the other teams, season by season since ${firstSeason}`}
				>
					{teams.map(({ slug, name }, index) => (
						<path
							key={slug}
							d={toAreaPath(edges, index)}
							vectorEffect="non-scaling-stroke"
							className={chartStyle.area}
							style={{
								fill: colors[index],
								opacity: hovered === null || hovered === index ? 1 : 0.45,
							}}
							onPointerEnter={() => setHovered(index)}
							onPointerLeave={() => setHovered(null)}
							// A mouse leads to the team; a touch only picks the season
							onClick={(event) => {
								if ((event.nativeEvent as globalThis.PointerEvent).pointerType === "mouse") {
									navigate({ to: ROUTES.TEAM, params: { teamSlug: slug } });
								}
							}}
						>
							<title>{name}</title>
						</path>
					))}
					<path
						d={toAreaPath(edges, teams.length)}
						vectorEffect="non-scaling-stroke"
						className={chartStyle.area}
						style={{ fill: OTHERS_COLOR }}
					>
						<title>Other teams</title>
					</path>
				</svg>
				<span
					className={chartStyle.cursor}
					style={{ left: toLeft(Math.min(selected, lastIndex)) }}
				/>
			</div>
			<div className={chartStyle.axis} aria-hidden="true">
				{decades.map(({ season }) => (
					<span
						key={season}
						className={chartStyle.decade}
						style={{ left: toLeft(season - firstSeason) }}
					>
						{season}
					</span>
				))}
			</div>
			<p className={chartStyle.season} aria-live="polite">
				<span className={chartStyle.seasonYear}>{shown.season}</span>
				{shownTeams.map(({ slug, name, color, count }) => (
					<span key={slug} className={chartStyle.legendItem}>
						<span className={chartStyle.swatch} style={{ backgroundColor: color }} />
						{name} {count}
					</span>
				))}
				{shown.others > 0 && <span>Others {shown.others}</span>}
				<span className={css({ color: "textMuted" })}>
					of {shown.grandsPrix} Grands Prix
				</span>
			</p>
			<ul className={chartStyle.legend}>
				{teams.map(({ slug, name, wins }, index) => (
					<li key={slug} className={chartStyle.legendItem}>
						<span className={chartStyle.swatch} style={{ backgroundColor: colors[index] }} />
						<NameLink to={ROUTES.TEAM} params={{ teamSlug: slug }}>
							{name}
						</NameLink>
						<span className={css({ color: "textMuted" })}>{wins}</span>
					</li>
				))}
				<li className={chartStyle.legendItem}>
					<span className={chartStyle.swatch} style={{ backgroundColor: OTHERS_COLOR }} />
					Other teams
				</li>
			</ul>
		</div>
	);
};
