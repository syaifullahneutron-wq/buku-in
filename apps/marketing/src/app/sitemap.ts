import { locales } from "@repo/i18n";
import { clientEnv } from "@repo/env/client";
import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
	const origin = clientEnv.NEXT_PUBLIC_MARKETING_URL;
	const paths = ["", "/privacy-policy", "/terms-of-service", "/license"];

	return paths.flatMap((path) =>
		locales.map((locale) => {
			const languages = Object.fromEntries(
				locales.map((alt) => [alt, `${origin}/${alt}${path}`]),
			);

			return {
				url: `${origin}/${locale}${path}`,
				lastModified: new Date(),
				changeFrequency: path ? "monthly" : "weekly",
				priority: path ? 0.5 : 1,
				alternates: { languages },
			};
		}),
	);
}
