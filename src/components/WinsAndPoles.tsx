import type { FunctionComponent } from "react";

import { css } from "@/../styled-system/css";
import {
	GrandsPrixTable,
	type TGrandsPrixColumn,
} from "@/components/GrandsPrixTable";
import { DriverName, NameLink, TeamName } from "@/components/NameLink";
import type { TDriverDetailed } from "@/types/driver";
import type { TTeamDetailed } from "@/types/team";
import { toFlagUrl } from "@/utils/circuit";
import { ROUTES, WINS_AND_POLES_PAGE_SIZE } from "@/utils/constants";

type TDriverWinOrPole = TDriverDetailed["winsAndPoles"][number];
type TTeamWinOrPole = TTeamDetailed["winsAndPoles"][number];

const TITLE = "Wins and pole positions";

const winsAndPolesStyle = {
	grandPrix: css({
		display: "grid",
		gridTemplateColumns: "auto minmax(0, 1fr)",
		alignItems: "start",
		columnGap: 2,
	}),
	flag: css({
		width: 5,
		height: "auto",
		marginTop: "5px",
		borderRadius: "2px",
		// A thin line keeps the white of a flag apart from the background
		boxShadow: "0 0 0 1px token(colors.line)",
	}),
	circuitName: css({
		display: "block",
		color: "textMuted",
		fontSize: "sm",
		overflowWrap: "anywhere",
	}),
	mark: css({
		color: "accent",
	}),
};

// The Grand Prix leads to its circuit, named under it: Imola hosted the Italian Grand Prix of 1980
const GrandPrixCell: FunctionComponent<{
	grandPrix: TDriverWinOrPole | TTeamWinOrPole;
}> = ({ grandPrix: { name, circuit } }) => (
	<span className={winsAndPolesStyle.grandPrix}>
		{circuit.countryCode ? (
			<img
				className={winsAndPolesStyle.flag}
				src={toFlagUrl(circuit.countryCode)}
				alt=""
				width="20"
				loading="lazy"
			/>
		) : (
			<span />
		)}
		<span>
			<NameLink
				to={ROUTES.CIRCUIT}
				params={{ circuitSlug: circuit.slug }}
			>
				{name}
			</NameLink>
			<span className={winsAndPolesStyle.circuitName}>
				{circuit.name}
			</span>
		</span>
	</span>
);

const Mark: FunctionComponent<{ isOn: boolean; label: string }> = ({
	isOn,
	label,
}) =>
	isOn ? (
		<span role="img" aria-label={label} className={winsAndPolesStyle.mark}>
			●
		</span>
	) : (
		"-"
	);

const grandPrixColumn = {
	label: "Grand Prix",
	cell: (grandPrix: TDriverWinOrPole | TTeamWinOrPole) => (
		<GrandPrixCell grandPrix={grandPrix} />
	),
	isWide: true,
};

const driverColumns: TGrandsPrixColumn<TDriverWinOrPole>[] = [
	grandPrixColumn,
	{
		label: "Team",
		cell: ({ team }) => <TeamName name={team.name} slug={team.slug} />,
		isWide: true,
	},
	{
		label: "Win",
		cell: ({ isWin }) => <Mark isOn={isWin} label="Won" />,
	},
	{
		label: "Pole",
		cell: ({ isPole }) => <Mark isOn={isPole} label="Pole position" />,
	},
];

const teamColumns: TGrandsPrixColumn<TTeamWinOrPole>[] = [
	grandPrixColumn,
	{
		label: "Winner",
		cell: ({ winners }) =>
			winners.length
				? winners.map(({ name, slug }, index) => (
						<span key={name}>
							{index > 0 && " / "}
							<DriverName name={name} slug={slug} />
						</span>
					))
				: "-",
	},
	{
		label: "Pole position",
		cell: ({ pole }) =>
			pole ? <DriverName name={pole.name} slug={pole.slug} /> : "-",
	},
];

export const DriverWinsAndPoles: FunctionComponent<{
	winsAndPoles: TDriverWinOrPole[];
}> = ({ winsAndPoles }) => (
	<GrandsPrixTable
		title={TITLE}
		grandsPrix={winsAndPoles}
		columns={driverColumns}
		pageSize={WINS_AND_POLES_PAGE_SIZE}
	/>
);

export const TeamWinsAndPoles: FunctionComponent<{
	winsAndPoles: TTeamWinOrPole[];
}> = ({ winsAndPoles }) => (
	<GrandsPrixTable
		title={TITLE}
		grandsPrix={winsAndPoles}
		columns={teamColumns}
		pageSize={WINS_AND_POLES_PAGE_SIZE}
	/>
);
