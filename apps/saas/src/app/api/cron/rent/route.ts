import { syncRentCharges } from "@repo/api/finance";
import { env } from "@repo/env";
import type { NextRequest } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Daily rent auto-charge catch-up. Safe to call repeatedly (idempotent per user/date).
// Trigger: Vercel Cron (see apps/saas/vercel.json) or any external scheduler:
//   GET /api/cron/rent  with  Authorization: Bearer $CRON_SECRET
export async function GET(request: NextRequest) {
	const secret = env.CRON_SECRET;
	if (!secret) {
		return Response.json(
			{ message: "CRON_SECRET belum diset" },
			{ status: 503 },
		);
	}

	const bearer = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
	const provided = bearer || request.headers.get("x-cron-secret");
	if (provided !== secret) {
		return Response.json({ message: "Unauthorized" }, { status: 401 });
	}

	const result = await syncRentCharges();
	return Response.json(result);
}
