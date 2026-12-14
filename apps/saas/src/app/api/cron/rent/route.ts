import { pruneOldAttachments, syncRentCharges } from "@repo/api/finance";
import { createAutoBackups } from "@repo/api/business-settings";
import { sendShiftRecapReminders } from "@repo/api/notifications";
import { env } from "@repo/env";
import type { NextRequest } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MS_PER_DAY = 86_400_000;

// Daily rent auto-charge catch-up. Safe to call repeatedly (idempotent per user/date).
// Also stores the daily automatic backup and reminds Owners of yesterday's
// missing shift recap (the nominal is never assumed to be zero).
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
	const backups = await createAutoBackups();
	// Runs hourly (see vercel.json); each Owner is reminded at its own local hour.
	const reminders = await sendShiftRecapReminders(
		new Date(Date.now() - MS_PER_DAY),
	);
	// PRD 2.I: receipts older than a year are removed from storage.
	const prunedAttachments = await pruneOldAttachments();
	return Response.json({ ...result, backups, reminders, prunedAttachments });
}
