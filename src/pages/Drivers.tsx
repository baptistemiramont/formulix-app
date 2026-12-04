import { type FunctionComponent } from "react";

import { css } from "@/../styled-system/css";
import { CardGrid } from "@/components/cards/CardGrid";
import { DriverCard } from "@/components/cards/DriverCard";
import { CompareLink } from "@/components/CompareLink";
import { FilterPanel } from "@/components/form/FilterPanel";
import { Select } from "@/components/form/Select";
import { ToggleButton } from "@/components/form/ToggleButton";
import { ListResults } from "@/components/ListResults";
import { Pagination } from "@/components/Pagination";
import { useList } from "@/hooks/useList";
import { useTeams } from "@/hooks/useTeams";
import { layoutGutters } from "@/styles/layout";
import { cornerTitle } from "@/styles/title";
import type { TItemName } from "@/types/list";
import { driverSchema } from "@/types/schemas/driver";
import { toSelectOptions } from "@/utils/list";
import { getTeamColor } from "@/utils/team";

const DRIVER_NAME: TItemName = { one: "driver", other: "drivers" };

export const Drivers: FunctionComponent = () => {
	const { data: teams = [] } = useTeams();
	const list = useList("drivers", driverSchema, [
		"team",
		"nationality",
		"champion",
	]);
	const { data, error, isPlaceholderData } = list.result;

	const driversPageStyle = {
		container: {
			paddingY: 12,
			display: "grid",
			gridTemplateColumns: "minmax(0, 1fr)",
			gap: 6,
		},
	};

	return (
		<section className={css(layoutGutters, driversPageStyle.container)}>
			<h1 className={css(cornerTitle)}>Drivers</h1>
			<div className={css({ display: "flex" })}>
				<CompareLink label="Compare drivers" />
			</div>
			<FilterPanel
				search={{
					id: "drivers-search",
					label: "Search a driver",
					value: list.search,
					onChange: list.setSearch,
				}}
				total={data?.meta.total}
				itemName={DRIVER_NAME}
				isFiltered={list.isFiltered}
				onClear={list.clear}
			>
				<Select
					id="teams"
					label="Team"
					defaultOptionLabel="All"
					options={toSelectOptions(
						data?.meta.filters.team,
						"No team/Inactive"
					)}
					value={list.filters.team}
					changeHandler={(event) =>
						list.setFilter("team", event.target.value)
					}
				/>
				<Select
					id="nationalities"
					label="Nationality"
					defaultOptionLabel="All"
					options={toSelectOptions(data?.meta.filters.nationality)}
					value={list.filters.nationality}
					changeHandler={(event) =>
						list.setFilter("nationality", event.target.value)
					}
				/>
				<ToggleButton
					label="World champions"
					icon="mdi:trophy-outline"
					pressed={list.filters.champion === "true"}
					onChange={(pressed) =>
						list.setFilter("champion", pressed ? "true" : "")
					}
				/>
			</FilterPanel>
			<ListResults
				items={data?.data}
				error={error}
				isSearched={list.isSearched}
				itemName={DRIVER_NAME}
			>
				{(drivers) => (
					<CardGrid isBusy={isPlaceholderData}>
						{drivers.map((driver) => (
							<DriverCard
								key={driver.id}
								driver={driver}
								subtitle={
									driver.currentTeam?.name ??
									"No team/Inactive"
								}
								accentColor={getTeamColor(
									teams,
									driver.currentTeam?.slug
								)}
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
