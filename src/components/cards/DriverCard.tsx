import type { FunctionComponent } from "react";

import { Card } from "@/components/cards/Card";
import type { TDriver } from "@/types/driver";
import { ROUTES } from "@/utils/constants";
import { toPortraitType } from "@/utils/driver";

type TDriverCardProps = {
	driver: Pick<
		TDriver,
		"firstName" | "lastName" | "slug" | "avatar" | "avatarCredit"
	>;
	subtitle?: string;
	accentColor?: string;
};

// A driver's card, in the list and on a team's page alike: their portrait, leading to their page
export const DriverCard: FunctionComponent<TDriverCardProps> = ({
	driver,
	subtitle,
	accentColor,
}) => {
	const { firstName, lastName, slug, avatar, avatarCredit } = driver;
	const name = `${firstName} ${lastName}`;

	return (
		<Card
			title={name}
			image={avatar}
			imageAlt={`${name}'s portrait`}
			imageType={toPortraitType(avatarCredit)}
			linkPath={ROUTES.DRIVER}
			linkParams={{ driverSlug: slug }}
			subtitle={subtitle}
			accentColor={accentColor}
		/>
	);
};
