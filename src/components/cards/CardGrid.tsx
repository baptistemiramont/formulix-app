import type { FunctionComponent, PropsWithChildren } from "react";

import { css } from "@/../styled-system/css";

type TCardGridProps = PropsWithChildren<{
	// The previous page of a list, while the next one is on its way
	isBusy?: boolean;
}>;

const cardGridStyle = css({
	display: "grid",
	gap: 6,
	// A name longer than its card wraps instead of widening the column
	gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
	transition: "var(--default-animation)",
	"&[aria-busy=true]": {
		opacity: 0.5,
	},
	lg: {
		gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
	},
	"2xl": {
		gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
	},
});

// Cards side by side, two to four of them as the screen widens
export const CardGrid: FunctionComponent<TCardGridProps> = ({
	isBusy,
	children,
}) => (
	<ul aria-busy={isBusy} className={cardGridStyle}>
		{children}
	</ul>
);
