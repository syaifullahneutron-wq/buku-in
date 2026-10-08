import { loadEnvConfig } from "@next/env";
import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";
import path from "node:path";

loadEnvConfig(path.resolve(__dirname, "../.."));

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
	reactStrictMode: true,
	transpilePackages: [
		"@repo/api",
		"@repo/env",
		"@repo/validations",
		"@repo/payments",
		"@repo/ui",
		"@repo/i18n",
		"@repo/analytics",
	],
	typescript: {
		ignoreBuildErrors: false,
	},
	images: {
		remotePatterns: [
			{
				protocol: "https",
				hostname: "pub-6f0cf05705c7412b93a792350f3b3aa5.r2.dev",
			},
			{
				protocol: "https",
				hostname: "jdj14ctwppwprnqu.public.blob.vercel-storage.com",
			},
			{
				protocol: "https",
				hostname: "images.unsplash.com",
			},
			{
				protocol: "https",
				hostname: "avatars.githubusercontent.com",
			},
		],
	},
	async headers() {
		return process.env.NODE_ENV === "production"
			? [
					{
						source: "/:path*",
						headers: [
							{
								key: "X-DNS-Prefetch-Control",
								value: "on",
							},
							{
								key: "Strict-Transport-Security",
								value: "max-age=63072000; includeSubDomains; preload",
							},
							{
								key: "X-Frame-Options",
								value: "SAMEORIGIN",
							},
							{
								key: "X-Content-Type-Options",
								value: "nosniff",
							},
							{
								key: "X-XSS-Protection",
								value: "1; mode=block",
							},
							{
								key: "Referrer-Policy",
								value: "strict-origin-when-cross-origin",
							},
						],
					},
				]
			: [];
	},
};

export default withNextIntl(nextConfig);
