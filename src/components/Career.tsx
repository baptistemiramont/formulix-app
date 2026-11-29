import type { FunctionComponent } from "react";

import { css } from "@/../styled-system/css";
import { GrandPrixName } from "@/components/GrandPrixName";
import { cornerTitle } from "@/styles/title";
import type { TDriverDetailed } from "@/types/driver";
import { describeResult, formatResult, isPodiumResult } from "@/utils/driver";

type TFirsts = TDriverDetailed["firsts"];
type TRecentForm = NonNullable<TDriverDetailed["recentForm"]>;

const careerStyle = {
	section: css({
		display: "grid",
		gap: 4,
		lg: {
			gap: 8,
		},
	}),
	// One Grand Prix a line on small screens, side by side once they fit
	formList: css({
		display: "grid",
		gap: 3,
		md: {
			gridTemplateColumns: "repeat(5, minmax(0, 1fr))",
		},
	}),
	formItem: css({
		display: "grid",
		gridTemplateColumns: "3.5rem minmax(0, 1fr)",
		alignItems: "start",
		gap: 2,
		padding: 3,
		backgroundColor: "surface",
		md: {
			gridTemplateColumns: "minmax(0, 1fr)",
			alignContent: "start",
		},
	}),
	result: css.raw({
		textStyle: "figure",
		fontSize: "xl",
	}),
	podiumResult: css.raw({
		color: "accentText",
	}),
	firstsList: css({
		display: "grid",
		gap: 3,
		md: {
			gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
		},
	}),
	firstsItem: css({
		display: "grid",
		alignContent: "start",
		gap: 1,
		padding: 3,
		backgroundColor: "surface",
	}),
	label: css({
		color: "textMuted",
		textStyle: "label",
	}),
};

// The latest five Grands Prix, the oldest first: the latest reads last, as the season goes
export const RecentForm: FunctionComponent<{ recentForm: TRecentForm }> = ({
	recentForm,
}) => {
	if (!recentForm.length) return null;

	return (
		<div className={careerStyle.section}>
			<h2 className={css(cornerTitle)}>Recent form</h2>
			<ol className={careerStyle.formList}>
				{recentForm.map((grandPrix) => (
					<li
						key={`${grandPrix.season}-${grandPrix.round}`}
						className={careerStyle.formItem}
					>
						<span
							className={css(
								careerStyle.result,
								isPodiumResult(grandPrix.result) &&
									careerStyle.podiumResult
							)}
							title={describeResult(grandPrix.result)}
						>
							<span aria-hidden="true">
								{formatResult(grandPrix.result)}
							</span>
							<span className={css({ srOnly: true })}>
								{describeResult(grandPrix.result)}
							</span>
						</span>
						<GrandPrixName grandPrix={grandPrix} />
					</li>
				))}
			</ol>
		</div>
	);
};

const FIRSTS: { key: keyof TFirsts; label: string }[] = [
	{ key: "start", label: "First GP start" },
	{ key: "podium", label: "First podium" },
	{ key: "win", label: "First win" },
	{ key: "pole", label: "First pole position" },
];

// Only the ones that came: a driver without a podium has no first podium
export const Firsts: FunctionComponent<{ firsts: TFirsts }> = ({ firsts }) => {
	const cameFirsts = FIRSTS.flatMap(({ key, label }) => {
		const grandPrix = firsts[key];

		return grandPrix ? [{ key, label, grandPrix }] : [];
	});

	if (!cameFirsts.length) return null;

	return (
		<div className={careerStyle.section}>
			<h2 className={css(cornerTitle)}>Firsts</h2>
			<ul className={careerStyle.firstsList}>
				{cameFirsts.map(({ key, label, grandPrix }) => (
					<li key={key} className={careerStyle.firstsItem}>
						<p className={careerStyle.label}>{label}</p>
						<GrandPrixName grandPrix={grandPrix} withSeason />
					</li>
				))}
			</ul>
		</div>
	);
};
