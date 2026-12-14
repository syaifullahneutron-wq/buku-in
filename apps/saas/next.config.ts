import { loadEnvConfig } from "@next/env";
import { withMonitoring } from "@repo/monitoring/next-config";
import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";
import os from "node:os";
import path from "node:path";

loadEnvConfig(path.resolve(__dirname, "../.."));

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

// Phones on the same Wi-Fi reach the dev server by this machine's LAN IP, which
// Next blocks as a cross-origin dev resource unless it is listed. Derived at
// startup so a changed router lease does not break the demo.
const lanAddresses = Object.values(os.networkInterfaces())
	.flat()
	.filter((net) => net?.family === "IPv4" && !net.internal)
	.map((net) => net!.address);

const nextConfig: NextConfig = {
	/* config options here */
	reactStrictMode: true,
	allowedDevOrigins: lanAddresses,
	// Turbopack resolves from the monorepo root (pnpm-lock.yaml). Combined with
	// root .npmrc public-hoist for @sentry*, this lets injected
	// `import … from "@sentry/nextjs"` in instrumentation resolve correctly.
	turbopack: {
		root: path.resolve(__dirname, "../.."),
	},
	transpilePackages: [
		"@repo/env",
		"@repo/database",
		"@repo/validations",
		"@repo/mail",
		"@repo/auth",
		"@repo/ui",
		"@repo/api",
		"@repo/i18n",
		"@repo/monitoring",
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

export default withMonitoring(withNextIntl(nextConfig));
