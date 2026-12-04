import type { FunctionComponent } from "react";

import { Card } from "@/components/cards/Card";
import type { TTeam } from "@/types/team";
import { ROUTES } from "@/utils/constants";

type TTeamCardProps = {
	team: Pick<TTeam, "name" | "logo">;
	// The team whose page the card leads to; none for a former identity of the team already shown
	slug?: string;
	subtitle?: string;
	accentColor?: string;
};

// A team's card, in the list, on a driver's page and in a team's history alike: its logo, leading to its page
export const TeamCard: FunctionComponent<TTeamCardProps> = ({
	team,
	slug,
	subtitle,
	accentColor,
}) => (
	<Card
		title={team.name}
		image={team.logo}
		imageAlt={`${team.name}'s logo`}
		imageType="logo"
		linkPath={slug ? ROUTES.TEAM : undefined}
		linkParams={slug ? { teamSlug: slug } : undefined}
		subtitle={subtitle}
		accentColor={accentColor}
	/>
);
