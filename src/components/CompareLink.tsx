import { Icon } from "@iconify/react";
import { Link } from "@tanstack/react-router";
import type { FunctionComponent } from "react";

import { css } from "@/../styled-system/css";
import { ROUTES } from "@/utils/constants";

// Like the share button beside it on a driver's page
const linkStyle = css({
	display: "inline-flex",
	alignItems: "center",
	justifySelf: "center",
	gap: 1.5,
	paddingY: 1.5,
	paddingX: 3,
	color: "textMuted",
	textStyle: "label",
	backgroundColor: "surface",
	borderWidth: "1px",
	borderColor: "line",
	borderRadius: "md",
	transition: "var(--default-animation)",
	_hover: {
		color: "text",
	},
});

// The comparison, with the driver of the page as the first one when there is one
export const CompareLink: FunctionComponent<{
	driverSlug?: string;
	label?: string;
}> = ({ driverSlug, label = "Compare" }) => (
	<Link to={ROUTES.COMPARE} search={{ a: driverSlug, b: undefined }} className={linkStyle}>
		<Icon icon="mdi:compare-horizontal" className={css({ fontSize: 16 })} />
		{label}
	</Link>
);
