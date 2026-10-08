import { gateway } from "ai";

/** Default chat model via Vercel AI Gateway. */
export const DEFAULT_CHAT_MODEL = "openai/gpt-4o-mini";

export function getChatModel(modelId: string = DEFAULT_CHAT_MODEL) {
	return gateway(modelId);
}
