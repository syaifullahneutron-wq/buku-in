import { mailpitUrl } from "../constants";

type MailpitMessageSummary = {
	ID: string;
	Subject: string;
	To: Array<{ Address: string }>;
};

type MailpitMessage = {
	ID: string;
	Subject: string;
	HTML: string;
	Text: string;
};

type MailpitSearchResponse = {
	messages: MailpitMessageSummary[];
};

async function mailpitFetch(pathname: string, init?: RequestInit) {
	const response = await fetch(`${mailpitUrl}${pathname}`, init);
	if (!response.ok) {
		throw new Error(
			`Mailpit request failed: ${response.status} ${response.statusText}`,
		);
	}
	return response;
}

export async function clearMailbox() {
	await mailpitFetch("/api/v1/messages", { method: "DELETE" });
}

async function searchMessages(email: string, subject?: string) {
	const query = subject
		? `to:${email} subject:${subject}`
		: `to:${email}`;
	const response = await mailpitFetch(
		`/api/v1/search?query=${encodeURIComponent(query)}`,
	);
	return (await response.json()) as MailpitSearchResponse;
}

async function getMessage(id: string) {
	const response = await mailpitFetch(`/api/v1/message/${id}`);
	return (await response.json()) as MailpitMessage;
}

export async function waitForEmailHtml(
	email: string,
	options?: { subject?: string },
) {
	const result = await searchMessages(email, options?.subject);
	const latest = result.messages[0];
	if (!latest) {
		return null;
	}
	const message = await getMessage(latest.ID);
	return message.HTML || message.Text;
}

export function extractMagicLink(html: string) {
	const hrefMatch = html.match(/href="(https?:\/\/[^"]+)"/i);
	if (hrefMatch?.[1]) {
		return hrefMatch[1].replace(/&amp;/g, "&");
	}

	const plainMatch = html.match(/(https?:\/\/[^\s"'<>]+)/i);
	return plainMatch?.[1]?.replace(/&amp;/g, "&") ?? null;
}

export function extractOtp(html: string) {
	const match = html.match(/\b(\d{6})\b/);
	return match?.[1] ?? null;
}
