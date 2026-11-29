import type { FunctionComponent } from "react";

import { css } from "@/../styled-system/css";
import type { TDriversChampionship, TRaceResult, TRound } from "@/types/standing";
import {
	classifyResult,
	describeResult,
	formatShortResult,
	type TResultCategory,
} from "@/utils/driver";

type TDriverStanding = TDriversChampionship["standings"][number];

type TResultsGridProps = {
	rounds: TRound[];
	standings: TDriverStanding[];
};

// The app's colours: its red for the top three, a tint for the points, the plain card for the rest
const CATEGORY_STYLES = {
	win: css.raw({
		backgroundColor: "accent",
		color: "white",
	}),
	podium: css.raw({
		backgroundColor:
			"color-mix(in srgb, token(colors.accent) 30%, token(colors.surface))",
	}),
	points: css.raw({
		backgroundColor:
			"color-mix(in srgb, token(colors.text) 14%, token(colors.surface))",
	}),
	finished: css.raw({
		backgroundColor: "surface",
	}),
	retired: css.raw({
		backgroundColor: "surface",
		color: "textMuted",
	}),
	disqualified: css.raw({
		backgroundColor: "text",
		color: "bg",
	}),
	notStarted: css.raw({
		backgroundColor: "surface",
		color: "textMuted",
	}),
} satisfies Record<TResultCategory, object>;

const LEGEND: { category: TResultCategory; label: string; sample: string }[] =
	[
		{ category: "win", label: "Win", sample: "1" },
		{ category: "podium", label: "Podium", sample: "2" },
		{ category: "points", label: "Points", sample: "7" },
		{ category: "finished", label: "No points", sample: "14" },
		{ category: "retired", label: "Retired", sample: "DNF" },
		{ category: "disqualified", label: "Disqualified", sample: "DSQ" },
	];

const gridStyle = {
	container: css({
		display: "grid",
		gap: 3,
		// A grid item would otherwise grow to the table's width, and the page with it
		minWidth: 0,
	}),
	// The grid scrolls within its frame on a narrow screen: the page itself never does
	frame: css({
		// The hidden labels of the cells sit within it: outside, they would widen the page
		position: "relative",
		width: "fit-content",
		maxWidth: "full",
		overflowX: "auto",
		overscrollBehaviorX: "contain",
		borderWidth: "1px",
		borderColor: "line",
	}),
	table: css({
		borderCollapse: "separate",
		borderSpacing: "2px",
		fontSize: "sm",
		fontVariantNumeric: "tabular-nums",
		textAlign: "center",
	}),
	headCell: css({
		minWidth: 9,
		paddingY: 1,
		color: "textMuted",
		textStyle: "label",
		fontWeight: "normal",
	}),
	// The drivers stay in sight while the rounds scroll past them
	driverCell: css.raw({
		position: "sticky",
		left: 0,
		zIndex: 1,
		paddingX: 2,
		backgroundColor: "bg",
		textAlign: "left",
		whiteSpace: "nowrap",
	}),
	position: css({
		display: "inline-block",
		minWidth: 6,
		color: "textMuted",
	}),
	resultCell: css.raw({
		minWidth: 9,
		height: 8,
		paddingX: 1,
		whiteSpace: "nowrap",
	}),
	legend: css({
		display: "flex",
		flexWrap: "wrap",
		gap: 3,
		color: "textMuted",
		fontSize: "sm",
	}),
	legendItem: css({
		display: "flex",
		alignItems: "center",
		gap: 2,
	}),
	legendSample: css.raw({
		display: "inline-grid",
		placeItems: "center",
		minWidth: 9,
		height: 7,
		paddingX: 1,
		borderWidth: "1px",
		borderColor: "line",
	}),
};

const ResultCell: FunctionComponent<{
	raceResult: TRaceResult | null;
	grandPrix: string;
}> = ({ raceResult, grandPrix }) => {
	if (!raceResult) {
		return <td className={css(gridStyle.resultCell)} />;
	}

	const description = `${grandPrix}: ${describeResult(raceResult.result)}${raceResult.points > 0 ? `, ${raceResult.points} pts` : ""}`;

	return (
		<td
			className={css(
				gridStyle.resultCell,
				CATEGORY_STYLES[classifyResult(raceResult)]
			)}
			title={description}
		>
			<span aria-hidden="true">{formatShortResult(raceResult.result)}</span>
			<span className={css({ srOnly: true })}>{description}</span>
		</td>
	);
};

// A season's Race results, a driver a line in championship order and a round a column
export const ResultsGrid: FunctionComponent<TResultsGridProps> = ({
	rounds,
	standings,
}) => {
	if (!rounds.length) return null;

	const grandPrixNames = rounds.map(
		({ round, name }) => name ?? `Round ${round}`
	);

	return (
		<div className={gridStyle.container}>
			<div className={gridStyle.frame}>
				<table className={gridStyle.table} aria-label="Results by round">
					<thead>
						<tr>
							<th
								className={css(gridStyle.driverCell, {
									color: "textMuted",
									textStyle: "label",
									fontWeight: "normal",
								})}
							>
								Driver
							</th>
							{rounds.map(({ round }, index) => (
								<th
									key={round}
									className={gridStyle.headCell}
									title={grandPrixNames[index]}
								>
									<span aria-hidden="true">R{round}</span>
									<span className={css({ srOnly: true })}>
										{grandPrixNames[index]}
									</span>
								</th>
							))}
						</tr>
					</thead>
					<tbody>
						{standings.map(({ position, driver, raceResults }) => (
							<tr key={driver.slug}>
								<th
									scope="row"
									className={css(gridStyle.driverCell, {
										fontWeight: "normal",
									})}
								>
									<span className={gridStyle.position}>
										{position ?? "-"}
									</span>
									{driver.firstName.charAt(0)}. {driver.lastName}
								</th>
								{rounds.map(({ round }, index) => (
									<ResultCell
										key={round}
										raceResult={raceResults[index] ?? null}
										grandPrix={grandPrixNames[index]}
									/>
								))}
							</tr>
						))}
					</tbody>
				</table>
			</div>
			<ul className={gridStyle.legend}>
				{LEGEND.map(({ category, label, sample }) => (
					<li key={category} className={gridStyle.legendItem}>
						<span
							className={css(
								gridStyle.legendSample,
								CATEGORY_STYLES[category]
							)}
						>
							{sample}
						</span>
						{label}
					</li>
				))}
			</ul>
		</div>
	);
};
