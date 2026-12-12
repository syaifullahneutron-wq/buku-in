import { randomUUID } from "node:crypto";
import { db } from "./index";

const seedEmail =
	process.env.SEED_EMAIL?.trim() || "me@example.com";
const e2eEmail =
	process.env.E2E_USER_EMAIL?.trim() ||
	seedEmail.replace("@", "+user@");

async function upsertUser(email: string, name: string) {
	await db.user.upsert({
		where: { email },
		create: {
			id: randomUUID(),
			name,
			email,
			emailVerified: true,
			hasOnboarded: true,
		},
		update: {
			emailVerified: true,
			hasOnboarded: true,
			isBanned: false,
		},
	});
}

async function main() {
	await upsertUser(seedEmail, seedEmail.split("@")[0] ?? "seed");
	await upsertUser(e2eEmail, e2eEmail.split("@")[0] ?? "e2e");
	// Seeded installs have no OWNER, and public sign-up may be closed, so the
	// seed account takes the owner role when nobody else does.
	if ((await db.user.count({ where: { appRole: "OWNER" } })) === 0) {
		await db.user.update({
			where: { email: seedEmail },
			data: { appRole: "OWNER" },
		});
	}
	console.log(`Seeded users: ${seedEmail}, ${e2eEmail}`);
}

main()
	.catch((error: unknown) => {
		console.error(error);
		process.exitCode = 1;
	})
	.finally(async () => {
		await db.$disconnect();
	});
