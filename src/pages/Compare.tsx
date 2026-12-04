import { useNavigate, useSearch } from "@tanstack/react-router";
import type { FunctionComponent, ReactNode } from "react";

import { css } from "@/../styled-system/css";
import { DriverPicker } from "@/components/DriverPicker";
import { LineChart, type TLineSeries } from "@/components/LineChart";
import { Loader } from "@/components/Loader";
import { DriverName } from "@/components/NameLink";
import { ShareButton } from "@/components/ShareButton";
import { useDriver } from "@/hooks/useDriver";
import { layoutGutters } from "@/styles/layout";
import { cornerTitle } from "@/styles/title";
import type { TCompareSearch } from "@/types/compare";
import type { TDriverDetailed } from "@/types/driver";
import { ROUTES } from "@/utils/constants";
import { formatBestFinish } from "@/utils/driver";

// The first driver in the app's red, the second in the text's colour: distinct in both themes, whatever their teams
const COLORS = ["var(--colors-accent)", "var(--colors-text)"];
const MAX_TICKS = 6;

type TFigure = {
	label: string;
	read: (driver: TDriverDetailed) => number | null;
	format?: (driver: TDriverDetailed) => string;
	// Which of the two is ahead: the most, the fewest, or neither for a count that tells nothing alone
	better?: "more" | "fewer";
};

const FIGURES: TFigure[] = [
	{ label: "World titles", read: ({ worldChampionshipsTitle }) => worldChampionshipsTitle, better: "more" },
	{ label: "Grand Prix wins", read: ({ grandPrixWins }) => grandPrixWins, better: "more" },
	{ label: "Pole positions", read: ({ polePositions }) => polePositions, better: "more" },
	{ label: "Podiums", read: ({ podiums }) => podiums, better: "more" },
	{ label: "Fastest laps since 2004", read: ({ fastestLaps }) => fastestLaps, better: "more" },
	{
		label: "Best finish",
		read: ({ bestFinish }) => bestFinish?.position ?? null,
		format: ({ bestFinish }) => (bestFinish ? formatBestFinish(bestFinish) : "-"),
		better: "fewer",
	},
	{ label: "GP starts", read: ({ grandPrixParticipation }) => grandPrixParticipation },
	{ label: "Retirements", read: ({ retirements }) => retirements },
];

const compareStyle = {
	container: css.raw({
		paddingTop: 4,
		paddingBottom: 12,
		display: "grid",
		gap: 8,
		lg: {
			gap: 12,
		},
	}),
	pickers: css({
		display: "grid",
		gap: 4,
		md: {
			gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
		},
	}),
	section: css({
		display: "grid",
		gap: 4,
		lg: {
			gap: 8,
		},
	}),
	figures: css({
		width: "full",
		borderCollapse: "collapse",
		fontVariantNumeric: "tabular-nums",
	}),
	figureRow: css({
		borderBottomWidth: "1px",
		borderColor: "line",
	}),
	figureLabel: css({
		paddingY: 3,
		paddingRight: 2,
		color: "textMuted",
		textStyle: "label",
		textAlign: "left",
		fontWeight: "normal",
	}),
	figureHead: css({
		paddingY: 2,
		textAlign: "right",
		overflowWrap: "anywhere",
	}),
	figureValue: css({
		paddingY: 3,
		paddingLeft: 2,
		textAlign: "right",
		textStyle: "figure",
		fontSize: "lg",
	}),
	ahead: css({
		color: "accentText",
	}),
	empty: css({
		color: "textMuted",
	}),
};

// A few round values from the lowest to the highest, for an axis
function listTicks(lowest: number, highest: number): number[] {
	const span = Math.max(highest - lowest, 1);
	const rawStep = span / (MAX_TICKS - 1);
	const magnitude = 10 ** Math.floor(Math.log10(rawStep));
	const step = [1, 2, 5, 10].map((factor) => factor * magnitude).find((candidate) => candidate >= rawStep) ?? magnitude * 10;
	const ticks: number[] = [];

	for (let tick = Math.ceil(lowest / step) * step; tick <= highest; tick += step) ticks.push(tick);

	return ticks.length ? ticks : [lowest];
}

const FigureValue: FunctionComponent<{
	figure: TFigure;
	driver: TDriverDetailed;
	other: TDriverDetailed;
}> = ({ figure, driver, other }) => {
	const value = figure.read(driver);
	const otherValue = figure.read(other);
	const isAhead =
		figure.better !== undefined &&
		value !== null &&
		(otherValue === null || (figure.better === "more" ? value > otherValue : value < otherValue));

	return (
		<td className={[compareStyle.figureValue, isAhead ? compareStyle.ahead : value === null ? compareStyle.empty : ""].join(" ")}>
			{figure.format ? figure.format(driver) : (value ?? "-")}
		</td>
	);
};

// Each driver's place in the championship, season by season over the seasons either raced
function listStandingSeries(drivers: TDriverDetailed[]): { series: TLineSeries[]; seasons: number[]; lowest: number } {
	const allSeasons = drivers.flatMap(({ standings }) => standings.map(({ season }) => season));
	const first = Math.min(...allSeasons);
	const last = Math.max(...allSeasons);
	const seasons = Array.from({ length: last - first + 1 }, (_, index) => first + index);
	const series = drivers.map(({ slug, firstName, lastName, standings }, index) => {
		const positions = new Map(standings.map(({ season, position }) => [season, position]));

		return {
			key: slug,
			label: `${firstName} ${lastName}`,
			color: COLORS[index],
			values: seasons.map((season) => positions.get(season) ?? null),
		};
	});
	const lowest = Math.max(5, ...series.flatMap(({ values }) => values.filter((value): value is number => value !== null)));

	return { series, seasons, lowest };
}

// Each driver's wins or Podiums added up GP start after GP start, over the longer career
function listProgressionSeries(drivers: TDriverDetailed[], count: "wins" | "podiums"): { series: TLineSeries[]; length: number; highest: number } {
	const length = Math.max(...drivers.map(({ careerProgression }) => careerProgression[count].length));
	const series = drivers.map(({ slug, firstName, lastName, careerProgression }, index) => ({
		key: slug,
		label: `${firstName} ${lastName}`,
		color: COLORS[index],
		values: Array.from({ length }, (_, start) => careerProgression[count][start] ?? null),
	}));
	const highest = Math.max(1, ...drivers.map(({ careerProgression }) => careerProgression[count][careerProgression[count].length - 1] ?? 0));

	return { series, length, highest };
}

const Comparison: FunctionComponent<{ drivers: [TDriverDetailed, TDriverDetailed] }> = ({ drivers }) => {
	const [first, second] = drivers;
	const hasStandings = drivers.every(({ standings }) => standings.length > 0);
	const standings = hasStandings ? listStandingSeries(drivers) : null;
	const wins = listProgressionSeries(drivers, "wins");
	const podiums = listProgressionSeries(drivers, "podiums");
	const startTicks = listTicks(1, wins.length).map((start) => ({ index: start - 1, label: String(start) }));
	const progressionCharts: ReactNode[] = [
		{ caption: "Grand Prix wins after each GP start", ...wins },
		{ caption: "Podiums after each GP start", ...podiums },
	].map(({ caption, series, length, highest }) => (
		<LineChart
			key={caption}
			caption={caption}
			series={series}
			length={length}
			xTicks={startTicks}
			yMax={highest}
			yTicks={listTicks(0, highest)}
			describePoint={(index) => `GP start ${index + 1}`}
		/>
	));

	return (
		<>
			<div className={compareStyle.section}>
				<h2 className={css(cornerTitle)}>Career</h2>
				<table className={compareStyle.figures}>
					<thead>
						<tr>
							<td />
							{drivers.map(({ slug, firstName, lastName }, index) => (
								<th key={slug} className={compareStyle.figureHead} style={{ color: COLORS[index] }}>
									<DriverName name={`${firstName} ${lastName}`} slug={slug} />
								</th>
							))}
						</tr>
					</thead>
					<tbody>
						{FIGURES.map((figure) => (
							<tr key={figure.label} className={compareStyle.figureRow}>
								<th scope="row" className={compareStyle.figureLabel}>
									{figure.label}
								</th>
								<FigureValue figure={figure} driver={first} other={second} />
								<FigureValue figure={figure} driver={second} other={first} />
							</tr>
						))}
					</tbody>
				</table>
			</div>
			{standings && (
				<div className={compareStyle.section}>
					<h2 className={css(cornerTitle)}>Championship</h2>
					<LineChart
						caption="Drivers' championship position by season"
						series={standings.series}
						length={standings.seasons.length}
						xTicks={listTicks(standings.seasons[0], standings.seasons[standings.seasons.length - 1]).map((season) => ({
							index: season - standings.seasons[0],
							label: String(season),
						}))}
						yMax={standings.lowest}
						yTicks={[1, ...listTicks(1, standings.lowest).filter((tick) => tick > 1)]}
						isInverted
						describePoint={(index) => standings.seasons[index]}
						formatValue={(position) => `P${position}`}
					/>
				</div>
			)}
			<div className={compareStyle.section}>
				<h2 className={css(cornerTitle)}>Career progression</h2>
				{progressionCharts}
			</div>
		</>
	);
};

// Two drivers side by side, both chosen in the address so that a comparison is shared as a link
export const Compare: FunctionComponent = () => {
	const { a, b } = useSearch({ from: ROUTES.COMPARE });
	const navigate = useNavigate({ from: ROUTES.COMPARE });
	const first = useDriver(a ?? "");
	const second = useDriver(b ?? "");
	const choose = (search: TCompareSearch): void => {
		navigate({ search: (previous: TCompareSearch) => ({ ...previous, ...search }), replace: true });
	};
	const name = (driver?: TDriverDetailed): string | null => (driver ? `${driver.firstName} ${driver.lastName}` : null);
	const isLoading = (Boolean(a) && first.isLoading) || (Boolean(b) && second.isLoading);

	return (
		<section className={css(layoutGutters, compareStyle.container)}>
			<h1 className={css(cornerTitle)}>Compare drivers</h1>
			<div className={compareStyle.pickers}>
				<DriverPicker
					id="compare-first"
					label="First driver"
					picked={name(first.data)}
					color={COLORS[0]}
					onPick={(slug) => choose({ a: slug })}
					onClear={() => choose({ a: undefined })}
				/>
				<DriverPicker
					id="compare-second"
					label="Second driver"
					picked={name(second.data)}
					color={COLORS[1]}
					onPick={(slug) => choose({ b: slug })}
					onClear={() => choose({ b: undefined })}
				/>
			</div>
			{isLoading && <Loader />}
			{first.data && second.data && (
				<>
					<ShareButton title={`${name(first.data)} vs ${name(second.data)}`} />
					<Comparison drivers={[first.data, second.data]} />
				</>
			)}
		</section>
	);
};
