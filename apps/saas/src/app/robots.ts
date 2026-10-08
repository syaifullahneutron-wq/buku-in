import { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
	return {
		rules: [
			{
				userAgent: "*",
				allow: ["/sign-in", "/sign-up"],
				disallow: [
					"/dashboard/",
					"/admin/",
					"/api/",
					"/onboarding/",
					"/billing/",
					"/profile/",
				],
			},
		],
	};
}
