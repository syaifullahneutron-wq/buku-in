import {
	convertToModelMessages,
	createUIMessageStreamResponse,
	streamText,
	toUIMessageStream,
	type UIMessage,
} from "ai";

import { getChatModel } from "./models";

export type CreateChatUIMessageResponseOptions = {
	messages: UIMessage[];
	modelId?: string;
	system?: string;
};

/**
 * Streams a chat completion as a UI message response for useChat / DefaultChatTransport.
 */
export async function createChatUIMessageResponse({
	messages,
	modelId,
	system,
}: CreateChatUIMessageResponseOptions): Promise<Response> {
	const result = streamText({
		model: getChatModel(modelId),
		system,
		messages: await convertToModelMessages(messages),
	});

	return createUIMessageStreamResponse({
		stream: toUIMessageStream({ stream: result.stream }),
	});
}
