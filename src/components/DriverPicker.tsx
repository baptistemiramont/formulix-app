import { type FunctionComponent, useState } from "react";

import { useQuery } from "@tanstack/react-query";

import { css } from "@/../styled-system/css";
import { getListPage } from "@/api/list";
import { SearchField } from "@/components/form/SearchField";
import { HapticButton } from "@/components/HapticButton";
import { useSearchQuery } from "@/hooks/useSearchQuery";
import { driverSchema } from "@/types/schemas/driver";

// The drivers a search proposes: enough to find one, few enough to read at a glance
const PICKER_RESULTS = 6;

type TDriverPickerProps = {
	id: string;
	label: string;
	// The driver picked, by name, null until one is
	picked: string | null;
	// Shown beside the picked driver, the colour they are drawn in
	color: string;
	onPick: (slug: string) => void;
	onClear: () => void;
};

const pickerStyle = {
	container: css({
		display: "grid",
		alignContent: "start",
		gap: 2,
		minWidth: 0,
	}),
	label: css({
		color: "textMuted",
		textStyle: "label",
	}),
	picked: css({
		display: "flex",
		alignItems: "center",
		justifyContent: "space-between",
		gap: 2,
		padding: 3,
		backgroundColor: "surface",
		borderLeftWidth: "4px",
	}),
	name: css({
		fontWeight: "bold",
		overflowWrap: "anywhere",
	}),
	change: css({
		color: "textMuted",
		textStyle: "label",
		cursor: "pointer",
		_hover: {
			color: "accentText",
		},
	}),
	results: css({
		display: "grid",
		gap: 1,
	}),
	result: css({
		display: "flex",
		justifyContent: "space-between",
		gap: 2,
		width: "full",
		paddingX: 3,
		paddingY: 2,
		textAlign: "left",
		backgroundColor: "surface",
		cursor: "pointer",
		_hover: {
			color: "accentText",
		},
	}),
	team: css({
		color: "textMuted",
		fontSize: "sm",
		whiteSpace: "nowrap",
	}),
	hint: css({
		color: "textMuted",
		fontSize: "sm",
	}),
};

// A driver found by name, as the drivers' list searches them: online only, a search made before stays
export const DriverPicker: FunctionComponent<TDriverPickerProps> = ({
	id,
	label,
	picked,
	color,
	onPick,
	onClear,
}) => {
	const [search, setSearch] = useState("");
	const searchQuery = useSearchQuery(search);
	const { data, isError } = useQuery({
		queryKey: ["searchDrivers", searchQuery],
		queryFn: () => getListPage("drivers", { search: searchQuery, page: 1 }, driverSchema),
		enabled: searchQuery !== "",
	});

	if (picked !== null) {
		return (
			<div className={pickerStyle.container}>
				<p className={pickerStyle.label}>{label}</p>
				<div className={pickerStyle.picked} style={{ borderColor: color }}>
					<span className={pickerStyle.name}>{picked}</span>
					<HapticButton type="button" onClick={onClear} className={pickerStyle.change}>
						Change
					</HapticButton>
				</div>
			</div>
		);
	}

	return (
		<div className={pickerStyle.container}>
			<p className={pickerStyle.label}>{label}</p>
			<SearchField id={id} label="Search a driver" value={search} onChange={setSearch} />
			{isError && <p className={pickerStyle.hint}>The search needs a connection.</p>}
			{data && !data.data.length && <p className={pickerStyle.hint}>No driver found.</p>}
			{data && data.data.length > 0 && (
				<ul className={pickerStyle.results}>
					{data.data.slice(0, PICKER_RESULTS).map(({ slug, firstName, lastName, currentTeam }) => (
						<li key={slug}>
							<HapticButton
								type="button"
								onClick={() => {
									setSearch("");
									onPick(slug);
								}}
								className={pickerStyle.result}
							>
								<span>
									{firstName} {lastName}
								</span>
								{currentTeam && <span className={pickerStyle.team}>{currentTeam.name}</span>}
							</HapticButton>
						</li>
					))}
				</ul>
			)}
		</div>
	);
};
