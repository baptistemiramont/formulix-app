import { type CSSProperties, type FunctionComponent } from "react";

import { useParams } from "@tanstack/react-router";

import { css } from "@/../styled-system/css";
import { Card } from "@/components/cards/Card";
import { StatCard } from "@/components/cards/StatCard";
import { Firsts, RecentForm } from "@/components/Career";
import { CompareLink } from "@/components/CompareLink";
import { Error } from "@/components/Error";
import { Loader } from "@/components/Loader";
import { DriverSeasonRounds } from "@/components/SeasonRounds";
import { ShareButton } from "@/components/ShareButton";
import { StandingsChart } from "@/components/StandingsChart";
import { TeammateDuels } from "@/components/TeammateDuels";
import { DriverWinsAndPoles } from "@/components/WinsAndPoles";
import { useDriver } from "@/hooks/useDriver";
import { useTeams } from "@/hooks/useTeams";
import { layoutGutters } from "@/styles/layout";
import { cornerTitle } from "@/styles/title";
import { ROUTES } from "@/utils/constants";
import { formatBestFinish, formatBirth } from "@/utils/driver";
import { listDriverBands, nameDriverSeason } from "@/utils/standings";
import { getTeamColor } from "@/utils/team";

const linkStyle = css({
	textDecoration: "underline",
	textDecorationColor: "accent",
	textUnderlineOffset: "3px",
	transition: "var(--default-animation)",
	_hover: {
		color: "accentText",
	},
});

export const Driver: FunctionComponent = () => {
	const { driverSlug } = useParams({ from: ROUTES.DRIVER });
	const {
		data: driver,
		isLoading: isDriverLoading,
		error: driverError,
	} = useDriver(driverSlug);
	// The list of teams gives the colour of the Current team: without it, the page goes without
	const { data: allTeams = [], isLoading: isTeamsLoading } = useTeams();

	if (isDriverLoading || isTeamsLoading) return <Loader />;

	if (driverError) return <Error message="Failed to load driver data" />;

	if (!driver) return <Error message="Driver not found" />;

	const {
		firstName,
		lastName,
		avatar,
		avatarCredit,
		country,
		worldChampionshipsTitle,
		podiums,
		grandPrixParticipation,
		grandPrixWins,
		polePositions,
		fastestLaps,
		retirements,
		bestFinish,
		firsts,
		recentForm,
		teammateDuels,
		raceNumber,
		code,
		dateOfBirth,
		wikipediaUrl,
		teams,
		standings,
		winsAndPoles,
	} = driver;

	const currentTeamSlug = teams.find(
		({ isCurrentTeam }) => isCurrentTeam
	)?.originalTeamSlug;
	const currentTeamColor = getTeamColor(allTeams, currentTeamSlug);

	const identity = [
		code,
		raceNumber !== null && `#${raceNumber}`,
		dateOfBirth && formatBirth(dateOfBirth),
	].filter(Boolean);

	const standingsBySeason = new Map(
		standings.map((standing) => [standing.season, standing])
	);
	const nameSeason = (season: number): string | undefined => {
		const standing = standingsBySeason.get(season);

		return standing && nameDriverSeason(standing);
	};

	// The Current team first, sorted as a copy: the answer stays as the cache keeps it
	const sortedTeams = [...teams].sort((a, b) => {
		if (a.isCurrentTeam && !b.isCurrentTeam) return -1;
		if (!a.isCurrentTeam && b.isCurrentTeam) return 1;
		return 0;
	});

	const teamsList = sortedTeams.map(
		({ id, name, originalTeamSlug, logo, isCurrentTeam }) => (
			<Card
				key={id}
				title={name}
				image={logo}
				imageAlt={`${name}'s logo`}
				imageType="logo"
				linkPath={`/teams/${originalTeamSlug}`}
				linkParams={{ teamSlug: originalTeamSlug }}
				subtitle={isCurrentTeam ? "Current" : undefined}
				accentColor={isCurrentTeam ? currentTeamColor : undefined}
			/>
		)
	);

	const driverPageStyle = {
		container: {
			paddingTop: 4,
			paddingBottom: 12,
			display: "grid",
			gap: 8,
		},
		driverMainInfosContainer: {
			display: "grid",
			gap: 4,
			lg: {
				gridTemplateColumns: "1fr 1fr",
				alignItems: "center",
			},
		},
		driverPortraitContainer: {
			display: "grid",
			justifyContent: "center",
			gap: 3,
		},
		driverAvatarContainer: {
			display: "grid",
			justifyContent: "center",
			backgroundImage:
				"linear-gradient(to top, color-mix(in srgb, var(--driver-accent, token(colors.line)) 28%, transparent), transparent 75%)",
		},
		// The team's colour shows behind a cutout only: around a photo, it would only border it
		driverPhotoContainer: {
			backgroundImage: "none",
		},
		// A photo takes the square of a cutout, cropped from the top where the face is
		driverPhoto: {
			width: "200px",
			aspectRatio: "1",
			objectFit: "cover",
			objectPosition: "top",
		},
		photoCredit: {
			justifySelf: "center",
			maxWidth: "40ch",
			color: "textMuted",
			fontSize: "xs",
			lineHeight: 1.4,
			textAlign: "center",
			overflowWrap: "anywhere",
			// An author's name can run long, with an archive's references: the photo's page has it whole
			lineClamp: 2,
		},
		driverName: {
			textAlign: "center",
		},
		driverIdentity: {
			display: "grid",
			justifyItems: "center",
			gap: 1,
			color: "textMuted",
			textStyle: "label",
			textAlign: "center",
		},
		driverCareerContainer: {
			display: "grid",
			gap: 4,
			lg: {
				gap: 8,
			},
		},
		driverCareerCaption: {
			color: "textMuted",
			textStyle: "label",
		},
		driverStatListContainer: {
			height: "100%",
		},
		driverStatList: {
			height: "100%",
			display: "grid",
			gap: 3,
		},
		driverTeamsContainer: {
			display: "grid",
			gap: 8,
		},
		driverTeamsList: {
			display: "grid",
			gap: 6,
			gridTemplateColumns: "repeat(2, 1fr)",
			lg: {
				gridTemplateColumns: "repeat(3, 1fr)",
			},
			"2xl": {
				gridTemplateColumns: "repeat(4, 1fr)",
			},
		},
	};

	return (
		<section className={css(layoutGutters, driverPageStyle.container)}>
			<div className={css(driverPageStyle.driverMainInfosContainer)}>
				<div className={css(driverPageStyle.driverPortraitContainer)}>
					<div
						className={css(
							driverPageStyle.driverAvatarContainer,
							avatarCredit && driverPageStyle.driverPhotoContainer
						)}
						style={
							{
								"--driver-accent": currentTeamColor,
							} as CSSProperties
						}
					>
						<img
							src={avatar}
							alt={`${firstName} ${lastName} avatar`}
							width="200"
							loading="lazy"
							className={
								avatarCredit
									? css(driverPageStyle.driverPhoto)
									: undefined
							}
						/>
					</div>
					{avatarCredit && (
						<p className={css(driverPageStyle.photoCredit)}>
							<a
								href={avatarCredit.source}
								target="_blank"
								rel="noreferrer"
								className={linkStyle}
							>
								Photo
							</a>
							{avatarCredit.author && ` · ${avatarCredit.author}`}
							{" · "}
							{avatarCredit.licenseUrl ? (
								<a
									href={avatarCredit.licenseUrl}
									target="_blank"
									rel="noreferrer"
									className={linkStyle}
								>
									{avatarCredit.license}
								</a>
							) : (
								avatarCredit.license
							)}
						</p>
					)}
					<h1 className={css(driverPageStyle.driverName)}>
						{firstName} {lastName}
					</h1>
					{(identity.length > 0 || wikipediaUrl) && (
						<div className={css(driverPageStyle.driverIdentity)}>
							{identity.length > 0 && <p>{identity.join(" · ")}</p>}
							{wikipediaUrl && (
								<a
									href={wikipediaUrl}
									target="_blank"
									rel="noreferrer"
									className={linkStyle}
								>
									Wikipedia
								</a>
							)}
						</div>
					)}
					<div className={css({ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 2 })}>
						<ShareButton title={`${firstName} ${lastName}`} />
						<CompareLink driverSlug={driver.slug} />
					</div>
				</div>
				<div className={css(driverPageStyle.driverStatListContainer)}>
					<ul className={css(driverPageStyle.driverStatList)}>
						<StatCard
							label="Country"
							value={country}
							accentColor={currentTeamColor}
						/>
						<StatCard
							label="World championships won"
							value={worldChampionshipsTitle}
							accentColor={currentTeamColor}
						/>
						{grandPrixWins !== null && (
							<StatCard
								label="Grand Prix wins"
								value={grandPrixWins}
								accentColor={currentTeamColor}
							/>
						)}
						{polePositions !== null && (
							<StatCard
								label="Pole positions"
								value={polePositions}
								accentColor={currentTeamColor}
							/>
						)}
						<StatCard
							label="Podiums"
							value={podiums}
							accentColor={currentTeamColor}
						/>
						{fastestLaps !== null && (
							<StatCard
								label="Fastest laps since 2004"
								value={fastestLaps}
								accentColor={currentTeamColor}
							/>
						)}
						<StatCard
							label="GP participations"
							value={grandPrixParticipation}
							accentColor={currentTeamColor}
						/>
						{bestFinish !== null && (
							<StatCard
								label="Best finish"
								value={formatBestFinish(bestFinish)}
								accentColor={currentTeamColor}
							/>
						)}
						{retirements !== null && (
							<StatCard
								label="Retirements"
								value={retirements}
								accentColor={currentTeamColor}
							/>
						)}
					</ul>
				</div>
			</div>
			{recentForm && <RecentForm recentForm={recentForm} />}
			{standings.length > 0 && (
				<div className={css(driverPageStyle.driverCareerContainer)}>
					<h2 className={css(cornerTitle)}>
						{firstName} {lastName}'s career
					</h2>
					<p className={css(driverPageStyle.driverCareerCaption)}>
						Drivers' championship position by season
					</p>
					<StandingsChart
						championship="drivers"
						name={`${firstName} ${lastName}`}
						bands={listDriverBands(standings, currentTeamSlug)}
						standings={standings}
						firstSeason={standings[0].season}
						lastSeason={standings[standings.length - 1].season}
						teamColor={currentTeamColor}
						nameSeason={nameSeason}
					/>
					<DriverSeasonRounds
						// Another driver's page starts from their latest season
						key={driver.slug}
						slug={driver.slug}
						seasons={standings.map(({ season }) => season)}
					/>
				</div>
			)}
			<Firsts firsts={firsts} />
			<TeammateDuels
				// Another driver's page starts from their first page
				key={`${driver.slug}-duels`}
				teammateDuels={teammateDuels}
			/>
			<DriverWinsAndPoles
				// Another driver's page starts from their first page
				key={driver.slug}
				winsAndPoles={winsAndPoles}
			/>
			<div className={css(driverPageStyle.driverTeamsContainer)}>
				<h2 className={css(cornerTitle)}>
					{firstName} {lastName}'s team(s)
				</h2>
				<ul className={css(driverPageStyle.driverTeamsList)}>
					{teamsList}
				</ul>
			</div>
		</section>
	);
};
