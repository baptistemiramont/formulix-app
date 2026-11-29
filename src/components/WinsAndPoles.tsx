import type { FunctionComponent } from "react";

import { css } from "@/../styled-system/css";
import { GrandPrixName } from "@/components/GrandPrixName";
import {
	GrandsPrixTable,
	type TGrandsPrixColumn,
} from "@/components/GrandsPrixTable";
import { DriverName, TeamName } from "@/components/NameLink";
import type { TDriverDetailed } from "@/types/driver";
import type { TTeamDetailed } from "@/types/team";
import { WINS_AND_POLES_PAGE_SIZE } from "@/utils/constants";

type TDriverWinOrPole = TDriverDetailed["winsAndPoles"][number];
type TTeamWinOrPole = TTeamDetailed["winsAndPoles"][number];

const TITLE = "Wins and pole positions";

const winsAndPolesStyle = {
	mark: css({
		color: "accent",
	}),
};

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
		<GrandPrixName grandPrix={grandPrix} />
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
