import type { FunctionComponent } from "react";

import { Page } from "@/layouts/Page";
import { ReminderProvider } from "@/providers/ReminderProvider";

export const App: FunctionComponent = () => {
	return (
		<ReminderProvider>
			<Page />
		</ReminderProvider>
	);
};
