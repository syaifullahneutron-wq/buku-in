import React from "react";
import {
	Accordion,
	AccordionContent,
	AccordionItem,
	AccordionTrigger,
} from "@repo/ui/accordion";
import { getTranslations } from "next-intl/server";

export async function FAQSection() {
	const t = await getTranslations("faq");
	const faqs = [0, 1, 2, 3, 4, 5].map((index) => ({
		question: t(`items.${index}.question`),
		answer: t(`items.${index}.answer`),
	}));

	return (
		<div className="mx-auto max-w-3xl">
			<div className="text-center">
				<h2 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl md:text-5xl">
					{t("title")}
					<span className="block text-primary">{t("titleHighlight")}</span>
				</h2>
				<p className="mx-auto mt-4 max-w-2xl text-lg text-muted-foreground text-balance">
					{t("description")}
				</p>
			</div>

			<Accordion type="single" collapsible className="mt-12">
				{faqs.map((faq, index) => (
					<AccordionItem key={index} value={`item-${index}`}>
						<AccordionTrigger className="py-5 text-left text-base font-medium hover:no-underline sm:text-lg">
							{faq.question}
						</AccordionTrigger>
						<AccordionContent className="pb-5 text-sm leading-relaxed text-muted-foreground sm:text-base">
							{faq.answer}
						</AccordionContent>
					</AccordionItem>
				))}
			</Accordion>
		</div>
	);
}
