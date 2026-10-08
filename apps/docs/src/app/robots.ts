import type { MetadataRoute } from "next";
import { clientEnv } from "@repo/env/client";

export default function robots(): MetadataRoute.Robots {
	return {
		rules: [
			{
				userAgent: "*",
				allow: "/",
			},
		],
		sitemap: `${clientEnv.NEXT_PUBLIC_DOCS_URL.replace(/\/$/, "")}/sitemap.xml`,
	};
}
