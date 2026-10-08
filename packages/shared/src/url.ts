import { clientEnv } from "@repo/env/client";

export function absoluteUrl(path: string) {
	return `${clientEnv.NEXT_PUBLIC_APP_URL}${path}`;
}
