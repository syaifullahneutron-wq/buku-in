import { createApiClient, handle } from "@repo/api/client";
import { clientEnv } from "@repo/env/client";

export const api = createApiClient(`${clientEnv.NEXT_PUBLIC_SAAS_URL}/api`);
export { handle };
