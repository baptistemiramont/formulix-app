import { z } from "zod";

import { API_URL, QUERY_HEADERS } from "@/utils/constants";

// An answer the API turned down, with its status: a 404 tells what the API does not hold from a failure
export class ApiError extends Error {
	readonly status: number;

	constructor(status: number, path: string) {
		super(`The API answered ${path} with ${status}`);
		this.name = "ApiError";
		this.status = status;
	}
}

// Sends a request to the API with its key, and lets through only an answer it accepted
export async function send(
	path: string,
	init: RequestInit = {}
): Promise<Response> {
	const response = await fetch(`${API_URL}${path}`, {
		...init,
		headers: { ...QUERY_HEADERS, ...init.headers },
	});

	if (!response.ok) throw new ApiError(response.status, path);

	return response;
}

// Every answer of the API carries its content under data
const answerSchema = z.object({ data: z.unknown() });

// The content of an answer, read as the schema describes it: a ZodError names the field that does not match
export async function request<T extends z.ZodType>(
	path: string,
	schema: T
): Promise<z.output<T>> {
	const response = await send(path);
	const { data } = answerSchema.parse(await response.json());

	return schema.parse(data);
}
