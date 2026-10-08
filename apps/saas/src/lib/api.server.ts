import { appRouter } from "@repo/api";
import { createApiClient, handle } from "@repo/api/client";
import { env } from "@repo/env";
import { headers } from "next/headers";

export async function serverApi() {
	const headerList = await headers();

	return createApiClient(`${env.NEXT_PUBLIC_APP_URL}/api`, {
		headers: headerList,
		fetch: ((input, init) =>
			appRouter.request(input, init)) as typeof fetch,
	});
}

export { handle };
