import { type FunctionComponent, lazy, Suspense } from "react";

import { css } from "@/../styled-system/css";
import { CardGrid } from "@/components/cards/CardGrid";
import { CircuitCard } from "@/components/cards/CircuitCard";
import { FilterPanel } from "@/components/form/FilterPanel";
import { SegmentedControl } from "@/components/form/SegmentedControl";
import { Select } from "@/components/form/Select";
import { IconSwitch } from "@/components/IconSwitch";
import { ListResults } from "@/components/ListResults";
import { Loader } from "@/components/Loader";
import { Pagination } from "@/components/Pagination";
import { useCircuitsOnMap } from "@/hooks/useCircuitsOnMap";
import { useFilter } from "@/hooks/useFilter";
import { useList } from "@/hooks/useList";
import { layoutGutters } from "@/styles/layout";
import { cornerTitle } from "@/styles/title";
import type { TItemName } from "@/types/list";
import { circuitSchema } from "@/types/schemas/circuit";
import {
	CIRCUITS_VIEWS,
	FILTER_STORAGE_KEYS,
	STATUS_OPTIONS,
} from "@/utils/constants";
import { toSelectOptions } from "@/utils/list";

// Loaded once chosen, with the world it draws: the list does without it
const CircuitsMap = lazy(() =>
	import("@/components/CircuitsMap").then(({ CircuitsMap }) => ({
		default: CircuitsMap,
	}))
);

type TCircuitsView = (typeof CIRCUITS_VIEWS)[keyof typeof CIRCUITS_VIEWS];

const VIEW_OPTIONS: { value: TCircuitsView; label: string; icon: string }[] =
	[
		{ value: CIRCUITS_VIEWS.LIST, label: "List", icon: "mdi:view-grid-outline" },
		{ value: CIRCUITS_VIEWS.MAP, label: "World map", icon: "mdi:map-outline" },
	];

const CIRCUIT_NAME: TItemName = { one: "circuit", other: "circuits" };

export const Circuits: FunctionComponent = () => {
	const list = useList("circuits", circuitSchema, ["status", "country"]);
	const [view, setView] = useFilter(FILTER_STORAGE_KEYS.CIRCUITS_VIEW);
	const isMap = view === CIRCUITS_VIEWS.MAP;
	// The list's page, asked on the map too: the count and the countries of the filters come with it
	const { data, error, isPlaceholderData } = list.result;
	const map = useCircuitsOnMap(list.query, isMap);

	const circuitsPageStyle = {
		container: {
			paddingY: 12,
			display: "grid",
			gridTemplateColumns: "minmax(0, 1fr)",
			gap: 6,
		},
		header: {
			display: "flex",
			justifyContent: "space-between",
			alignItems: "end",
			gap: 4,
		},
	};

	return (
		<section className={css(layoutGutters, circuitsPageStyle.container)}>
			<div className={css(circuitsPageStyle.header)}>
				<h1 className={css(cornerTitle)}>Circuits</h1>
				<IconSwitch
					label="View"
					options={VIEW_OPTIONS}
					value={isMap ? CIRCUITS_VIEWS.MAP : CIRCUITS_VIEWS.LIST}
					onChange={setView}
				/>
			</div>
			<FilterPanel
				search={{
					id: "circuits-search",
					label: "Search a circuit or a city",
					value: list.search,
					onChange: list.setSearch,
				}}
				total={data?.meta.total}
				itemName={CIRCUIT_NAME}
				isFiltered={list.isFiltered}
				onClear={list.clear}
			>
				<SegmentedControl
					id="circuits-status"
					label="Status"
					options={STATUS_OPTIONS}
					value={list.filters.status}
					onChange={(value) => list.setFilter("status", value)}
				/>
				<Select
					id="countries"
					label="Country"
					defaultOptionLabel="All"
					options={toSelectOptions(data?.meta.filters.country)}
					value={list.filters.country}
					changeHandler={(event) =>
						list.setFilter("country", event.target.value)
					}
				/>
			</FilterPanel>
			{isMap ? (
				<ListResults
					items={map.data}
					error={map.error}
					isSearched={list.isSearched}
					itemName={CIRCUIT_NAME}
				>
					{(circuits) => (
						<Suspense fallback={<Loader />}>
							<CircuitsMap
								circuits={circuits}
								isBusy={map.isPlaceholderData}
							/>
						</Suspense>
					)}
				</ListResults>
			) : (
				<ListResults
					items={data?.data}
					error={error}
					isSearched={list.isSearched}
					itemName={CIRCUIT_NAME}
				>
					{(circuits) => (
						<CardGrid isBusy={isPlaceholderData}>
							{circuits.map((circuit) => (
								<CircuitCard
									key={circuit.id}
									circuit={circuit}
								/>
							))}
						</CardGrid>
					)}
				</ListResults>
			)}
			{data && !isMap && (
				<Pagination
					page={data.meta.page}
					pageCount={data.meta.pageCount}
					onPageChange={list.setPage}
				/>
			)}
		</section>
	);
};
