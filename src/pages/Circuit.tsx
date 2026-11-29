import { type FunctionComponent, useEffect } from "react";

import { useParams } from "@tanstack/react-router";

import { css } from "@/../styled-system/css";
import { StatCard } from "@/components/cards/StatCard";
import { CircuitLayout } from "@/components/CircuitLayout";
import { Error } from "@/components/Error";
import {
	GrandsPrixTable,
	type TGrandsPrixColumn,
} from "@/components/GrandsPrixTable";
import { Loader } from "@/components/Loader";
import { DriverName, TeamName } from "@/components/NameLink";
import { ShareButton } from "@/components/ShareButton";
import { useData } from "@/hooks/useData";
import { layoutGutters } from "@/styles/layout";
import type { TCircuitDetailed } from "@/types/circuit";
import { formatLeaders, getLayoutUrl, toFlagUrl } from "@/utils/circuit";
import { ROUTES } from "@/utils/constants";

type TCircuitGrandPrix = TCircuitDetailed["grandsPrix"][number];
type TWinner = TCircuitGrandPrix["winners"][number];

const TeamNames: FunctionComponent<{ winners: TWinner[] }> = ({ winners }) => {
	// Drivers sharing the winning car raced for the same team: named once
	const teams = [
		...new Map(winners.map(({ team }) => [team.name, team])).values(),
	];

	return teams.map(({ name, slug }, index) => (
		<span key={name}>
			{index > 0 && " / "}
			<TeamName name={name} slug={slug} />
		</span>
	));
};

export const Circuit: FunctionComponent = () => {
	const { circuitSlug } = useParams({ from: ROUTES.CIRCUIT });
	const { setCircuitSlug, isCircuitLoading, circuit, circuitError } =
		useData();

	useEffect(() => {
		if (circuitSlug) {
			setCircuitSlug(circuitSlug);
		}
	}, [circuitSlug, setCircuitSlug]);

	if (isCircuitLoading) return <Loader />;

	if (circuitError)
		return (
			<Error message="An error has occurred while fetching the circuit data" />
		);

	if (!circuit) return <Error message="No circuit data found" />;

	const {
		isActive,
		name,
		slug,
		locality,
		country,
		countryCode,
		grandsPrixCount,
		firstSeason,
		lastSeason,
		grandPrixNames,
		mostWins,
		mostPoles,
		grandsPrix,
	} = circuit;

	// A single name would repeat on every line
	const hasSeveralNames = grandPrixNames.length > 1;

	const layoutUrl = getLayoutUrl(slug);
	const flagUrl = toFlagUrl(countryCode);

	const circuitPageStyle = {
		container: {
			paddingTop: 4,
			paddingBottom: 12,
			display: "grid",
			gap: 8,
			lg: {
				gap: 12,
			},
		},
		circuitMainInfosContainer: {
			display: "grid",
			gap: 4,
			lg: {
				gridTemplateColumns: "1fr 1fr",
				alignItems: "center",
			},
		},
		circuitPortraitContainer: {
			display: "grid",
			justifyItems: "center",
			gap: 2,
			textAlign: "center",
		},
		circuitFlagContainer: {
			display: "grid",
			justifyContent: "center",
			padding: 6,
			backgroundColor: "plate",
			borderTopWidth: "2px",
			borderRightWidth: "2px",
			borderColor: "accent",
			borderTopRightRadius: "2xl",
		},
		circuitFlag: {
			// A thin line keeps the white of a flag apart from the plate
			boxShadow: "0 0 0 1px token(colors.line)",
		},
		circuitLayoutContainer: {
			position: "relative",
			width: "250px",
			aspectRatio: "1",
			padding: 6,
			color: "text",
			backgroundColor: "surface",
			borderTopWidth: "2px",
			borderRightWidth: "2px",
			borderColor: "accent",
			borderTopRightRadius: "2xl",
			lg: {
				width: "300px",
			},
		},
		circuitLayoutFlag: {
			position: "absolute",
			top: 3,
			left: 3,
			width: 10,
			height: "auto",
			borderRadius: "2px",
			boxShadow: "0 0 0 1px token(colors.line)",
		},
		circuitLocation: {
			color: "textMuted",
			textStyle: "label",
		},
		circuitStatList: {
			display: "grid",
			gap: 3,
		},
	};

	const grandsPrixColumns: TGrandsPrixColumn<TCircuitGrandPrix>[] = [
		// A single name would repeat on every line
		...(hasSeveralNames
			? [
					{
						label: "Grand Prix",
						cell: ({ name: grandPrixName }: TCircuitGrandPrix) =>
							grandPrixName,
						isWide: true,
					},
				]
			: []),
		{
			label: "Winner",
			cell: ({ winners }) =>
				winners.map(({ name, slug }, index) => (
					<span key={name}>
						{index > 0 && " / "}
						<DriverName name={name} slug={slug} />
					</span>
				)),
		},
		{
			label: "Team",
			cell: ({ winners }) => <TeamNames winners={winners} />,
		},
		{
			label: "Pole position",
			cell: ({ pole }) =>
				pole ? <DriverName name={pole.name} slug={pole.slug} /> : "-",
		},
	];

	return (
		<section className={css(layoutGutters, circuitPageStyle.container)}>
			<div className={css(circuitPageStyle.circuitMainInfosContainer)}>
				<div className={css(circuitPageStyle.circuitPortraitContainer)}>
					{layoutUrl ? (
						<div
							className={css(
								circuitPageStyle.circuitLayoutContainer
							)}
						>
							<CircuitLayout
								url={layoutUrl}
								label={`${name}'s layout`}
							/>
							<img
								className={css(
									circuitPageStyle.circuitLayoutFlag
								)}
								src={flagUrl}
								alt={`${country}'s flag`}
								width="40"
							/>
						</div>
					) : (
						<div
							className={css(
								circuitPageStyle.circuitFlagContainer
							)}
						>
							<img
								className={css(circuitPageStyle.circuitFlag)}
								src={flagUrl}
								alt={`${country}'s flag`}
								width="200"
								loading="lazy"
							/>
						</div>
					)}
					<h1>{name}</h1>
					<p className={css(circuitPageStyle.circuitLocation)}>
						{locality}, {country}
					</p>
					{hasSeveralNames && <p>{grandPrixNames.join(" · ")}</p>}
					<ShareButton title={name} />
				</div>
				<ul className={css(circuitPageStyle.circuitStatList)}>
					<StatCard
						label="Status"
						value={isActive ? "Active" : "Inactive"}
					/>
					<StatCard
						label="Grands Prix hosted"
						value={grandsPrixCount}
					/>
					<StatCard
						label="First Grand Prix"
						value={firstSeason ?? "-"}
					/>
					<StatCard
						label="Last Grand Prix"
						value={lastSeason ?? "-"}
					/>
					<StatCard
						label="Most wins"
						value={formatLeaders(mostWins)}
					/>
					<StatCard
						label="Most pole positions"
						value={formatLeaders(mostPoles)}
					/>
				</ul>
			</div>
			<GrandsPrixTable
				title="Winners"
				grandsPrix={grandsPrix}
				columns={grandsPrixColumns}
			/>
		</section>
	);
};
