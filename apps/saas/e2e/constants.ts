import path from "node:path";

const seedEmail = process.env.SEED_EMAIL?.trim() || "me@example.com";

export const e2eUser = {
	email:
		process.env.E2E_USER_EMAIL?.trim() ||
		seedEmail.replace("@", "+user@"),
};

// Owner account: payroll/attendance/admin screens are owner-only.
export const ownerUser = {
	email: seedEmail,
};

export const paths = {
	signIn: "/sign-in",
	dashboard: "/dashboard",
	status: "/api/status",
} as const;

export const authStatePath = path.join(
	process.cwd(),
	"e2e",
	".playwright",
	"auth",
	"user.json",
);

export const mailpitUrl =
	process.env.MAILPIT_URL?.trim() || "http://localhost:8025";

export const baseURL =
	process.env.E2E_BASE_URL?.trim() ||
	process.env.NEXT_PUBLIC_SAAS_URL?.trim() ||
	"http://localhost:3000";
