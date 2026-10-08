import { loadEnvConfig } from "@next/env";
import { createMDX } from "fumadocs-mdx/next";
import type { NextConfig } from "next";
import path from "node:path";

loadEnvConfig(path.resolve(__dirname, "../.."));

const withMDX = createMDX();

const nextConfig: NextConfig = {
	reactStrictMode: true,
	// Monorepo root: pnpm links `next` into ../../node_modules/.pnpm. Rooting
	// Turbopack at apps/docs alone cannot follow that symlink (ENOENT / missing
	// next/package.json, then cascading build-manifest errors).
	turbopack: {
		root: path.resolve(__dirname, "../.."),
	},
	transpilePackages: ["@repo/env", "@repo/i18n", "@repo/ui", "@repo/analytics"],
	typescript: {
		ignoreBuildErrors: false,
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

export default withMDX(nextConfig);
