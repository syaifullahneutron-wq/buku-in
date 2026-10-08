"use client";

import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@repo/ui/button";
import { Textarea } from "@repo/ui/textarea";
import { ScrollArea } from "@repo/ui/scroll-area";
import { cn } from "@repo/ui/cn";

export function AiChatPage() {
	const t = useTranslations("ai");
	const [input, setInput] = useState("");
	const { messages, sendMessage, status, error } = useChat({
		transport: new DefaultChatTransport({
			api: "/api/ai/chat",
		}),
	});

	const isBusy = status === "submitted" || status === "streaming";

	return (
		<section className="flex h-[calc(100vh-4rem)] flex-col gap-4 p-4 md:p-6">
			<div className="space-y-1">
				<h1 className="text-2xl font-semibold tracking-tight md:text-3xl">
					{t("title")}
				</h1>
				<p className="text-sm text-muted-foreground">{t("description")}</p>
			</div>

			<ScrollArea className="min-h-0 flex-1 rounded-lg border bg-muted/30">
				<div className="flex flex-col gap-4 p-4">
					{messages.length === 0 ? (
						<p className="py-12 text-center text-sm text-muted-foreground">
							{t("empty")}
						</p>
					) : (
						messages.map((message) => (
							<div
								key={message.id}
								className={cn(
									"max-w-[85%] rounded-lg px-3 py-2 text-sm whitespace-pre-wrap",
									message.role === "user"
										? "ml-auto bg-primary text-primary-foreground"
										: "mr-auto bg-background border",
								)}
							>
								{message.parts.map((part, i) => {
									switch (part.type) {
										case "text":
											return (
												<span key={`${message.id}-${i}`}>
													{part.text}
												</span>
											);
										default:
											return null;
									}
								})}
							</div>
						))
					)}
				</div>
			</ScrollArea>

			{error ? (
				<p className="text-sm text-destructive" role="alert">
					{error.message || t("error")}
				</p>
			) : null}

			<form
				className="flex flex-col gap-2 sm:flex-row sm:items-end"
				onSubmit={(e) => {
					e.preventDefault();
					const text = input.trim();
					if (!text || isBusy) return;
					sendMessage({ text });
					setInput("");
				}}
			>
				<Textarea
					value={input}
					onChange={(e) => setInput(e.currentTarget.value)}
					placeholder={t("placeholder")}
					rows={2}
					className="min-h-[2.75rem] flex-1 resize-none"
					disabled={isBusy}
					onKeyDown={(e) => {
						if (e.key === "Enter" && !e.shiftKey) {
							e.preventDefault();
							e.currentTarget.form?.requestSubmit();
						}
					}}
				/>
				<Button type="submit" disabled={isBusy || !input.trim()}>
					{isBusy ? t("sending") : t("send")}
				</Button>
			</form>
		</section>
	);
}
