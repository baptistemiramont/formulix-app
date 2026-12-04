import { type FunctionComponent } from "react";

import { css } from "@/../styled-system/css";
import { CardGrid } from "@/components/cards/CardGrid";
import { TeamCard } from "@/components/cards/TeamCard";
import { FilterPanel } from "@/components/form/FilterPanel";
import { SegmentedControl } from "@/components/form/SegmentedControl";
import { ToggleButton } from "@/components/form/ToggleButton";
import { ListResults } from "@/components/ListResults";
import { Pagination } from "@/components/Pagination";
import { SharesOfWinsChart } from "@/components/SharesOfWinsChart";
import { useList } from "@/hooks/useList";
import { useRecords } from "@/hooks/useRecords";
import { layoutGutters } from "@/styles/layout";
import { cornerTitle } from "@/styles/title";
import type { TItemName } from "@/types/list";
import { teamSchema } from "@/types/schemas/team";
import { STATUS_OPTIONS } from "@/utils/constants";
import { toTeamColor } from "@/utils/team";

const TEAM_NAME: TItemName = { one: "team", other: "teams" };

export const Teams: FunctionComponent = () => {
	// The Records carry each team's Share of wins, kept offline along with them
	const { data: records } = useRecords();
	const list = useList("teams", teamSchema, ["status", "titled"]);
	const { data, error, isPlaceholderData } = list.result;

	const teamsPageStyle = {
		container: {
			paddingY: 12,
			display: "grid",
			gridTemplateColumns: "minmax(0, 1fr)",
			gap: 6,
		},
	};

	return (
		<section className={css(layoutGutters, teamsPageStyle.container)}>
			<h1 className={css(cornerTitle)}>Teams</h1>
			{records && <SharesOfWinsChart sharesOfWins={records.sharesOfWins} />}
			<FilterPanel
				search={{
					id: "teams-search",
					label: "Search a team",
					value: list.search,
					onChange: list.setSearch,
				}}
				total={data?.meta.total}
				itemName={TEAM_NAME}
				isFiltered={list.isFiltered}
				onClear={list.clear}
			>
				<SegmentedControl
					id="teams-status"
					label="Status"
					options={STATUS_OPTIONS}
					value={list.filters.status}
					onChange={(value) => list.setFilter("status", value)}
				/>
				<ToggleButton
					label="Constructors' champions"
					icon="mdi:trophy-outline"
					pressed={list.filters.titled === "true"}
					onChange={(pressed) =>
						list.setFilter("titled", pressed ? "true" : "")
					}
				/>
			</FilterPanel>
			<ListResults
				items={data?.data}
				error={error}
				isSearched={list.isSearched}
				itemName={TEAM_NAME}
			>
				{(teams) => (
					<CardGrid isBusy={isPlaceholderData}>
						{teams.map((team) => (
							<TeamCard
								key={team.id}
								team={team}
								slug={team.slug}
								subtitle={team.isActive ? "Active" : "Inactive"}
								accentColor={toTeamColor(team.color)}
							/>
						))}
					</CardGrid>
				)}
			</ListResults>
			{data && (
				<Pagination
					page={data.meta.page}
					pageCount={data.meta.pageCount}
					onPageChange={list.setPage}
				/>
			)}
		</section>
	);
};
