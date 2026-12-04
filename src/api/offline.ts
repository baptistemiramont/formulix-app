import { request } from "@/api/request";
import type { TOfflineCopy } from "@/types/offline";
import { offlineCopySchema } from "@/types/schemas/offline";

export async function getOfflineCopy(): Promise<TOfflineCopy> {
	return request("/offline", offlineCopySchema);
}
