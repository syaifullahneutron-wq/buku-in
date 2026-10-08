import { appRouter } from "@repo/api";
import type { NextRequest } from "next/server";

export const runtime = "nodejs";

function handle(req: NextRequest) {
	return appRouter.fetch(req);
}

export const GET = handle;
export const POST = handle;
export const PATCH = handle;
export const PUT = handle;
export const DELETE = handle;
export const OPTIONS = handle;
