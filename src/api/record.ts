import { request } from "@/api/request";
import type { TRecords } from "@/types/record";
import { recordsSchema } from "@/types/schemas/record";

export async function getRecords(): Promise<TRecords> {
	return request("/records", recordsSchema);
}
