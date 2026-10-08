import { HTTPException } from "hono/http-exception";

export function fail(
	status: 400 | 401 | 403 | 404 | 429 | 500 | 503,
	message: string,
): never {
	throw new HTTPException(status, { message });
}
