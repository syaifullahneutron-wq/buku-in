import { createApiClient, handle } from "@repo/api/client";

export const api = createApiClient("/api");
export { handle };
