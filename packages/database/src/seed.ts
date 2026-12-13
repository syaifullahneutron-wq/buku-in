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

const incomeCategories = ["Penjualan ATK", "Jasa Cetak", "Pemasukan Lain"];
const expenseCategories = [
	"ATK",
	"Pengadaan Mesin",
	"Pemeliharaan Mesin",
	"Pemeliharaan Bangunan/Toko",
	"Peralatan",
	"Bahan Baku Kerja",
];

async function seedShopDefaults(ownerId: string) {
	if ((await db.incomeCategory.count({ where: { userId: ownerId } })) === 0) {
		await db.incomeCategory.createMany({
			data: incomeCategories.map((name, index) => ({
				userId: ownerId,
				name,
				sortOrder: index,
			})),
		});
	}
	if ((await db.expenseCategory.count({ where: { userId: ownerId } })) === 0) {
		await db.expenseCategory.createMany({
			data: expenseCategories.map((name, index) => ({
				userId: ownerId,
				name,
				sortOrder: index,
			})),
		});
	}
	// PRD 2.E: rent starts at Rp200.000/day until the Owner changes it.
	const today = new Date();
	const startOfDay = new Date(
		Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()),
	);
	const rent = await db.rentSetting.findFirst({ where: { userId: ownerId } });
	if (!rent) {
		await db.rentSetting.create({
			data: {
				userId: ownerId,
				amount: 200_000,
				method: "CASH",
				isActive: true,
				effectiveFrom: startOfDay,
			},
		});
	}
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
	const owner = await db.user.findUnique({ where: { email: seedEmail } });
	if (!owner) {
		throw new Error(`Seed owner ${seedEmail} not found`);
	}
	// The second account is the shop's ADMIN, so both logins share one shop.
	if (owner.email !== e2eEmail) {
		await db.user.update({
			where: { email: e2eEmail },
			data: { appRole: "ADMIN", ownerId: owner.id },
		});
	}
	await seedShopDefaults(owner.id);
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
