import {
	type ChangeEvent,
	type FunctionComponent,
	type ReactNode,
} from "react";

import { css } from "@/../styled-system/css";
import { Error } from "@/components/Error";
import { Select } from "@/components/form/Select";
import { HapticButton } from "@/components/HapticButton";
import { Loader } from "@/components/Loader";
import { ResultsGrid } from "@/components/ResultsGrid";
import { RoundsChart } from "@/components/RoundsChart";
import { StandingsList } from "@/components/StandingsList";
import { StandingsPodium } from "@/components/StandingsPodium";
import { useConstructorsChampionship } from "@/hooks/useConstructorsChampionship";
import { useDriversChampionship } from "@/hooks/useDriversChampionship";
import { useFilter } from "@/hooks/useFilter";
import { fieldContainer } from "@/styles/form";
import { layoutGutters } from "@/styles/layout";
import { cornerTitle } from "@/styles/title";
import type { TChampionship } from "@/types/standing";
import { FILTER_STORAGE_KEYS } from "@/utils/constants";
import {
	listConstructorLines,
	listDriverLines,
	ROUNDS_FOCUS_SIZE,
} from "@/utils/rounds";
import {
	FIRST_CHAMPIONSHIP_SEASON,
	listConstructorRows,
	listDriverRows,
	splitPodium,
	toChampionshipSeason,
} from "@/utils/standings";

// The drivers' championship first: it opens the page, so only choosing the constructors' one needs keeping
const CHAMPIONSHIPS: { value: TChampionship; label: string }[] = [
	{ value: "drivers", label: "Drivers" },
	{ value: "constructors", label: "Constructors" },
];

export const Standings: FunctionComponent = () => {
	const [storedChampionship, setChampionship] = useFilter(
		FILTER_STORAGE_KEYS.STANDINGS_CHAMPIONSHIP
	);
	const [storedSeason, setSeason] = useFilter(
		FILTER_STORAGE_KEYS.STANDINGS_SEASON
	);
	const championship: TChampionship =
		storedChampionship === "constructors" ? "constructors" : "drivers";
	const season = toChampionshipSeason(storedSeason);
	const {
		data: driversChampionship,
		isLoading: isDriversChampionshipLoading,
		error: driversChampionshipError,
	} = useDriversChampionship(season);
	const {
		data: constructorsChampionship,
		isLoading: isConstructorsChampionshipLoading,
		error: constructorsChampionshipError,
	} = useConstructorsChampionship(season);
	// Every answer lists the same seasons: the current one's keeps the selector while another season loads, or fails to
	const {
		data: currentDriversChampionship,
		isLoading: isCurrentDriversChampionshipLoading,
	} = useDriversChampionship(null);

	// The drivers' championship goes further back, to 1950: its seasons serve both
	const seasons = (
		currentDriversChampionship ??
		driversChampionship ??
		constructorsChampionship
	)?.seasons;

	if (!seasons) {
		return isCurrentDriversChampionshipLoading ||
			isDriversChampionshipLoading ||
			isConstructorsChampionshipLoading ? (
			<Loader />
		) : (
			<Error message="Failed to load the standings" />
		);
	}

	const [currentSeason] = seasons;
	const shownSeason = season ?? currentSeason;

	function handleSeasonChange(event: ChangeEvent<HTMLSelectElement>): void {
		setSeason(event.target.value);
	}

	const seasonOptions = seasons
		.filter((option) => option !== currentSeason)
		.map((option) => ({ label: String(option), value: String(option) }));

	const standingsPageStyle = {
		container: {
			paddingY: 12,
			display: "grid",
			gridTemplateColumns: "minmax(0, 1fr)",
			gap: 6,
		},
		formFieldsContainer: {
			display: "grid",
			gridTemplateColumns: "minmax(0, 1fr)",
			gap: 6,
			sm: {
				gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
			},
			lg: {
				gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
			},
			"2xl": {
				gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
			},
		},
		championshipLabel: {
			color: "textMuted",
			textStyle: "label",
		},
		championshipGroup: {
			display: "grid",
			gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
			gap: 1,
			padding: 1,
			backgroundColor: "surface",
			borderWidth: "1px",
			borderColor: "line",
			borderRadius: "md",
		},
		championshipOption: {
			paddingX: 2,
			paddingY: 1.5,
			color: "textMuted",
			textStyle: "label",
			borderRadius: "sm",
			cursor: "pointer",
			transition: "var(--default-animation)",
			_hover: {
				color: "text",
			},
			// Still red under the finger: a phone keeps the hover on the option just tapped
			"&[aria-pressed=true], &[aria-pressed=true]:hover": {
				color: "accentText",
				backgroundColor: "surfaceMuted",
			},
		},
		standingsContainer: {
			display: "grid",
			gap: 4,
		},
		standingsCaption: {
			color: "textMuted",
			textStyle: "label",
		},
	};

	const isConstructors = championship === "constructors";
	const shownChampionship = isConstructors
		? constructorsChampionship && {
				season: constructorsChampionship.season,
				isFinal: constructorsChampionship.isFinal,
				rows: listConstructorRows(constructorsChampionship),
				rounds: constructorsChampionship.rounds,
				lines: listConstructorLines(constructorsChampionship),
				titleLabel: "Constructors' champion",
			}
		: driversChampionship && {
				season: driversChampionship.season,
				isFinal: driversChampionship.isFinal,
				rows: listDriverRows(driversChampionship),
				rounds: driversChampionship.rounds,
				lines: listDriverLines(driversChampionship),
				titleLabel: "World champion",
			};
	const isLoading = isConstructors
		? isConstructorsChampionshipLoading
		: isDriversChampionshipLoading;
	const error = isConstructors
		? constructorsChampionshipError
		: driversChampionshipError;

	let standings: ReactNode;

	if (isConstructors && shownSeason < FIRST_CHAMPIONSHIP_SEASON) {
		standings = (
			<p>
				No constructors' championship in {shownSeason}: it started in{" "}
				{FIRST_CHAMPIONSHIP_SEASON}.
			</p>
		);
	} else if (error) {
		standings = <Error message="Failed to load the standings" />;
	} else if (isLoading || !shownChampionship) {
		standings = <Loader />;
	} else {
		const [podiumRows, listRows] = splitPodium(shownChampionship.rows);

		standings = (
			<div className={css(standingsPageStyle.standingsContainer)}>
				<p className={css(standingsPageStyle.standingsCaption)}>
					{shownChampionship.isFinal
						? "Final standings"
						: "Provisional standings"}
				</p>
				<StandingsPodium
					rows={podiumRows}
					titleLabel={shownChampionship.titleLabel}
				/>
				{/* A single round draws no line yet */}
				{shownChampionship.rounds.length > 1 && (
					<>
						<p className={css(standingsPageStyle.standingsCaption)}>
							Points after each round
						</p>
						<RoundsChart
							// Another season or championship lights up its own leaders
							key={`${championship}-${shownChampionship.season}`}
							championship={championship}
							season={shownChampionship.season}
							rounds={shownChampionship.rounds}
							lines={shownChampionship.lines}
							initialFocus={shownChampionship.lines
								.slice(0, ROUNDS_FOCUS_SIZE)
								.map(({ key }) => key)}
						/>
					</>
				)}
				<StandingsList
					rows={listRows}
					titleLabel={shownChampionship.titleLabel}
				/>
				{/* An answer kept from before the API gave the Race results has none to show */}
				{!isConstructors &&
					driversChampionship?.standings.some(({ raceResults }) =>
						raceResults.some(Boolean)
					) && (
					<>
						<p className={css(standingsPageStyle.standingsCaption)}>
							Results by round
						</p>
						<ResultsGrid
							rounds={driversChampionship.rounds}
							standings={driversChampionship.standings}
						/>
					</>
				)}
			</div>
		);
	}

	return (
		<section className={css(layoutGutters, standingsPageStyle.container)}>
			<h1 className={css(cornerTitle)}>Standings</h1>
			<form>
				<div className={css(standingsPageStyle.formFieldsContainer)}>
					<div className={css(fieldContainer)}>
						<p
							id="championship"
							className={css(
								standingsPageStyle.championshipLabel
							)}
						>
							Championship
						</p>
						<div
							role="group"
							aria-labelledby="championship"
							className={css(
								standingsPageStyle.championshipGroup
							)}
						>
							{CHAMPIONSHIPS.map(({ value, label }) => (
								<HapticButton
									key={value}
									type="button"
									onClick={() =>
										setChampionship(
											value === "constructors"
												? value
												: ""
										)
									}
									aria-pressed={championship === value}
									haptic={championship !== value}
									className={css(
										standingsPageStyle.championshipOption
									)}
								>
									{label}
								</HapticButton>
							))}
						</div>
					</div>
					<Select
						id="season"
						label="Season"
						defaultOptionLabel={String(currentSeason)}
						options={seasonOptions}
						value={season === null ? "" : String(season)}
						changeHandler={handleSeasonChange}
						onReset={() => setSeason("")}
					/>
				</div>
			</form>
			{standings}
		</section>
	);
};
