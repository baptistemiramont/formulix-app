import { type ReactNode, useRef, useState } from "react";

import { css } from "@/../styled-system/css";
import { Pagination } from "@/components/Pagination";
import { cornerTitle } from "@/styles/title";

export type TGrandsPrixColumn<T> = {
	label: string;
	cell: (grandPrix: T) => ReactNode;
	// Across the whole card on small screens, where the other cells go two by two
	isWide?: boolean;
};

type TGrandsPrixTableProps<T> = {
	title: string;
	grandsPrix: T[];
	// After the season, which always comes first
	columns: TGrandsPrixColumn<T>[];
	// A long list comes a page at a time, and a new page shows from the title; without it, every Grand Prix shows
	pageSize?: number;
	// What tells the rows apart, the season and round by default
	rowKey?: (row: T) => string;
};

const tableStyle = {
	container: css({
		display: "grid",
		gap: 4,
		scrollMarginTop: 4,
		lg: {
			gap: 8,
			// Clear of the header, which stays at the top of a desktop screen
			scrollMarginTop: 28,
		},
	}),
	table: css({
		// Rows stack as cards on small screens: a table layout would keep them as wide as their content
		display: "block",
		width: "full",
		borderCollapse: "collapse",
		textAlign: "left",
		lg: {
			display: "table",
		},
	}),
	head: css({
		display: "none",
		lg: {
			display: "table-header-group",
		},
	}),
	headCell: css({
		paddingX: 3,
		paddingY: 2,
		color: "textMuted",
		textStyle: "label",
		borderBottomWidth: "1px",
		borderColor: "line",
	}),
	body: css({
		display: "grid",
		gap: 3,
		lg: {
			display: "table-row-group",
		},
	}),
	row: css({
		display: "grid",
		gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
		gap: 2,
		padding: 3,
		backgroundColor: "surface",
		lg: {
			display: "table-row",
			padding: 0,
			backgroundColor: "transparent",
			borderBottomWidth: "1px",
			borderColor: "line",
		},
	}),
	cell: css.raw({
		display: "grid",
		alignContent: "start",
		lg: {
			display: "table-cell",
			paddingX: 3,
			paddingY: 3,
		},
		_before: {
			content: "attr(data-label)",
			color: "textMuted",
			textStyle: "label",
			lg: {
				content: "none",
			},
		},
	}),
	wideCell: css.raw({
		gridColumn: "1 / -1",
	}),
	season: css.raw({
		gridColumn: "1 / -1",
		textStyle: "figure",
		fontSize: "xl",
		_before: {
			display: "none",
		},
	}),
};

// Grands Prix in a table on wide screens, in cards on small ones, the season heading each of them
export function GrandsPrixTable<T extends { season: number; round?: number }>({
	title,
	grandsPrix,
	columns,
	pageSize,
	rowKey = ({ season, round }) => `${season}-${round}`,
}: TGrandsPrixTableProps<T>): ReactNode {
	const [page, setPage] = useState(1);
	const containerRef = useRef<HTMLDivElement>(null);

	if (!grandsPrix.length) return null;

	const pageCount = pageSize ? Math.ceil(grandsPrix.length / pageSize) : 1;
	const shownGrandsPrix = pageSize
		? grandsPrix.slice((page - 1) * pageSize, page * pageSize)
		: grandsPrix;

	return (
		<div ref={containerRef} className={tableStyle.container}>
			<h2 className={css(cornerTitle)}>{title}</h2>
			<table className={tableStyle.table}>
				<thead className={tableStyle.head}>
					<tr>
						<th className={tableStyle.headCell}>Season</th>
						{columns.map(({ label }) => (
							<th key={label} className={tableStyle.headCell}>
								{label}
							</th>
						))}
					</tr>
				</thead>
				<tbody className={tableStyle.body}>
					{shownGrandsPrix.map((grandPrix) => (
						<tr
							key={rowKey(grandPrix)}
							className={tableStyle.row}
						>
							<td className={css(tableStyle.cell, tableStyle.season)}>
								{grandPrix.season}
							</td>
							{columns.map(({ label, cell, isWide }) => (
								<td
									key={label}
									data-label={label}
									className={css(
										tableStyle.cell,
										isWide && tableStyle.wideCell
									)}
								>
									<span>{cell(grandPrix)}</span>
								</td>
							))}
						</tr>
					))}
				</tbody>
			</table>
			<Pagination
				page={page}
				pageCount={pageCount}
				onPageChange={setPage}
				scrollTarget={containerRef}
			/>
		</div>
	);
}
