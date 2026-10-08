import { execSync } from "node:child_process";
import path from "node:path";
import "../env";

const rootDir = path.resolve(process.cwd(), "../..");

export default function globalSetup() {
	execSync("pnpm --filter @repo/database db:migrate:deploy", {
		cwd: rootDir,
		stdio: "inherit",
		env: process.env,
	});
	execSync("pnpm --filter @repo/database db:seed", {
		cwd: rootDir,
		stdio: "inherit",
		env: process.env,
	});
}
