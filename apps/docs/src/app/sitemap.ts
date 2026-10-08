import { locales } from "@repo/i18n";
import { clientEnv } from "@repo/env/client";
import type { MetadataRoute } from "next";
import { source } from "../lib/source";

export default function sitemap(): MetadataRoute.Sitemap {
	const origin = clientEnv.NEXT_PUBLIC_DOCS_URL.replace(/\/$/, "");

	return source.getLanguages().flatMap(({ pages }) =>
		pages.map((page) => {
			const languages = Object.fromEntries(
				locales.map((alt) => {
					const altPage = source.getPage(page.slugs, alt);
					return [alt, `${origin}${altPage?.url ?? `/${alt}`}`];
				}),
			);

			return {
				url: `${origin}${page.url}`,
				lastModified: new Date(),
				changeFrequency: "weekly" as const,
				priority: page.slugs.length === 0 ? 1 : 0.7,
				alternates: { languages },
			};
		}),
	);
}
