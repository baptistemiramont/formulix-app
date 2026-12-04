import { z } from "zod";

import { request, send } from "@/api/request";

const reminderKeySchema = z.object({
	publicKey: z.string(),
});

export async function getReminderKey(): Promise<string> {
	const { publicKey } = await request("/reminders/key", reminderKeySchema);

	return publicKey;
}

export async function saveSubscription(
	subscription: PushSubscription
): Promise<void> {
	await send("/reminders/subscription", {
		method: "PUT",
		headers: { "Content-Type": "application/json" },
		// The time zone the reminders reach the device in, sent again as it travels
		body: JSON.stringify({
			...subscription.toJSON(),
			timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
		}),
	});
}

export async function deleteSubscription(
	subscription: PushSubscription
): Promise<void> {
	await send("/reminders/subscription", {
		method: "DELETE",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify({ endpoint: subscription.endpoint }),
	});
}
