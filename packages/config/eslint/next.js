import { defineConfig, globalIgnores } from "eslint/config";
import nextCoreWebVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";

export const nextJsConfig = [
	...defineConfig([
		...nextCoreWebVitals,
		...nextTypescript,
		globalIgnores([
			"node_modules/**",
			".next/**",
			".source/**",
			"out/**",
			"build/**",
			"next-env.d.ts",
		]),
	]),
];
