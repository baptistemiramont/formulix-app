import type { FunctionComponent } from "react";

import { css } from "@/../styled-system/css";
import {
	GrandsPrixTable,
	type TGrandsPrixColumn,
} from "@/components/GrandsPrixTable";
import { DriverName } from "@/components/NameLink";
import type { TDriverDetailed } from "@/types/driver";
import { TEAMMATE_DUELS_PAGE_SIZE } from "@/utils/constants";

type TTeammateDuel = TDriverDetailed["teammateDuels"][number];

const duelStyle = {
	team: css({
		display: "block",
		color: "textMuted",
		fontSize: "sm",
	}),
	leading: css({
		color: "accentText",
		fontWeight: "bold",
	}),
};

// The driver's count first, the higher of the two lit up
const Score: FunctionComponent<{ driver: number; teammate: number }> = ({
	driver,
	teammate,
}) => (
	<span>
		<span className={driver > teammate ? duelStyle.leading : undefined}>
			{driver}
		</span>
		{" - "}
		<span className={teammate > driver ? duelStyle.leading : undefined}>
			{teammate}
		</span>
	</span>
);

const columns: TGrandsPrixColumn<TTeammateDuel>[] = [
	{
		label: "Teammate",
		cell: ({ teammate, team }) => (
			<span>
				<DriverName
					name={`${teammate.firstName} ${teammate.lastName}`}
					slug={teammate.slug}
				/>
				<span className={duelStyle.team}>{team.name}</span>
			</span>
		),
		isWide: true,
	},
	{
		label: "Race",
		cell: ({ race }) => <Score driver={race.ahead} teammate={race.behind} />,
	},
	{
		label: "Grid",
		cell: ({ grid }) => <Score driver={grid.ahead} teammate={grid.behind} />,
	},
	{
		label: "Points",
		cell: ({ points }) => (
			<Score driver={points.driver} teammate={points.teammate} />
		),
	},
	{
		label: "Grands Prix",
		cell: ({ grandsPrix }) => grandsPrix,
	},
];

// Season by season, who finished and started ahead and who scored more, the driver's count first
export const TeammateDuels: FunctionComponent<{
	teammateDuels: TTeammateDuel[];
}> = ({ teammateDuels }) => (
	<GrandsPrixTable
		title="Teammate duels"
		grandsPrix={teammateDuels}
		columns={columns}
		pageSize={TEAMMATE_DUELS_PAGE_SIZE}
		rowKey={({ season, teammate }) => `${season}-${teammate.slug}`}
	/>
);
