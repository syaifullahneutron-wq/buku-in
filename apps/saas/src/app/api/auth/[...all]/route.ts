import { auth } from "@repo/auth";
import { db } from "@repo/database";
import { isPublicSignupDisabled } from "@repo/env";
import { toNextJsHandler } from "better-auth/next-js";

const handler = toNextJsHandler(auth);

export const GET = handler.GET;

export async function POST(request: Request) {
	// Public sign-up is closed once an account exists; the first account of an
	// empty database still becomes OWNER. Owner-created admins call auth.api
	// directly and never hit this route.
	if (
		isPublicSignupDisabled() &&
		new URL(request.url).pathname.endsWith("/sign-up/email") &&
		(await db.user.count()) > 0
	) {
		return Response.json(
			{ message: "Pendaftaran ditutup. Minta Owner membuatkan akun." },
			{ status: 403 },
		);
	}
	return handler.POST(request);
}
