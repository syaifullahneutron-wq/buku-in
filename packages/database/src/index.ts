import { PrismaClient, $Enums, Prisma } from "@prisma/client";
import { env } from "@repo/env";

declare global {
	var cachedPrisma: PrismaClient | undefined;
}

const prisma =
	globalThis.cachedPrisma ??
	new PrismaClient({
		log: env.NODE_ENV === "production" ? ["error"] : ["error", "warn"],
	});

if (env.NODE_ENV !== "production") {
	globalThis.cachedPrisma = prisma;
}

export const db = prisma;
export { PrismaClient, $Enums, Prisma };
export type { PrismaClient as PrismaClientType };
