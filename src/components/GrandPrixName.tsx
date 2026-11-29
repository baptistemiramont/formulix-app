import type { FunctionComponent } from "react";

import { css } from "@/../styled-system/css";
import { NameLink } from "@/components/NameLink";
import { toFlagUrl } from "@/utils/circuit";
import { ROUTES } from "@/utils/constants";

type TCircuitGrandPrix = {
	season: number;
	name: string;
	circuit: { name: string; slug: string; countryCode: string | null };
};

const grandPrixNameStyle = {
	container: css({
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
	caption: css({
		display: "block",
		color: "textMuted",
		fontSize: "sm",
		overflowWrap: "anywhere",
	}),
};

// The Grand Prix leads to its circuit, named under it: Imola hosted the Italian Grand Prix of 1980
export const GrandPrixName: FunctionComponent<{
	grandPrix: TCircuitGrandPrix;
	// Its season goes under it too, where nothing else on the line gives it
	withSeason?: boolean;
}> = ({ grandPrix: { season, name, circuit }, withSeason = false }) => (
	<span className={grandPrixNameStyle.container}>
		{circuit.countryCode ? (
			<img
				className={grandPrixNameStyle.flag}
				src={toFlagUrl(circuit.countryCode)}
				alt=""
				width="20"
				loading="lazy"
			/>
		) : (
			<span />
		)}
		<span>
			<NameLink to={ROUTES.CIRCUIT} params={{ circuitSlug: circuit.slug }}>
				{name}
			</NameLink>
			<span className={grandPrixNameStyle.caption}>
				{withSeason ? `${season} · ${circuit.name}` : circuit.name}
			</span>
		</span>
	</span>
);
