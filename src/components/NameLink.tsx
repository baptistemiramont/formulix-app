import { Link } from "@tanstack/react-router";
import type { FunctionComponent, PropsWithChildren } from "react";

import { css } from "@/../styled-system/css";
import { ROUTES } from "@/utils/constants";

const linkStyle = css({
	textDecoration: "underline",
	textDecorationColor: "accent",
	textUnderlineOffset: "3px",
	transition: "var(--default-animation)",
	_hover: {
		color: "accentText",
	},
});

export const NameLink: FunctionComponent<
	PropsWithChildren<{ to: string; params: object }>
> = ({ to, params, children }) => (
	<Link to={to} params={params} className={linkStyle}>
		{children}
	</Link>
);

type TNamed = { name: string; slug: string | null };

// A driver Formulix does not follow has no page: their name alone
export const DriverName: FunctionComponent<TNamed> = ({ name, slug }) =>
	slug ? (
		<NameLink to={ROUTES.DRIVER} params={{ driverSlug: slug }}>
			{name}
		</NameLink>
	) : (
		<>{name}</>
	);

export const TeamName: FunctionComponent<TNamed> = ({ name, slug }) =>
	slug ? (
		<NameLink to={ROUTES.TEAM} params={{ teamSlug: slug }}>
			{name}
		</NameLink>
	) : (
		<>{name}</>
	);
