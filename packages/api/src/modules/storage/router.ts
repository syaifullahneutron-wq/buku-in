import { Hono } from "hono";
import {
	confirmUploadSchema,
	fileIdParamSchema,
	getObjectUrlSchema,
	uploadFileSchema,
} from "@repo/validations/storage";
import { zValidator } from "../../lib/validator";
import { rateLimit } from "../../middleware/rate-limit";
import { requireAuth, type AuthEnv } from "../../middleware/auth";
import {
	confirmUpload,
	createPublicUrl,
	createSignedUrl,
	createUploadUrl,
	deleteFile,
	listFiles,
} from "./service";

export const storageRouter = new Hono<AuthEnv>()
	.get("/", rateLimit("READ"), requireAuth, async (c) => {
		const session = c.get("session");
		return c.json(await listFiles(session.user.id));
	})
	.get(
		"/upload",
		rateLimit("WRITE"),
		requireAuth,
		zValidator("query", uploadFileSchema),
		async (c) => {
			const session = c.get("session");
			return c.json(await createUploadUrl(session.user.id, c.req.valid("query")));
		},
	)
	.post(
		"/confirm",
		rateLimit("WRITE"),
		requireAuth,
		zValidator("json", confirmUploadSchema),
		async (c) => {
			const session = c.get("session");
			return c.json(await confirmUpload(session.user.id, c.req.valid("json")));
		},
	)
	.get(
		"/signed",
		rateLimit("READ"),
		requireAuth,
		zValidator("query", getObjectUrlSchema),
		async (c) => {
			const session = c.get("session");
			return c.json(await createSignedUrl(session.user.id, c.req.valid("query")));
		},
	)
	.get(
		"/public",
		rateLimit("READ"),
		requireAuth,
		zValidator("query", getObjectUrlSchema),
		async (c) => {
			const session = c.get("session");
			return c.json(await createPublicUrl(session.user.id, c.req.valid("query")));
		},
	)
	.delete(
		"/:id",
		rateLimit("WRITE"),
		requireAuth,
		zValidator("param", fileIdParamSchema),
		async (c) => {
			const session = c.get("session");
			return c.json(await deleteFile(session.user.id, c.req.valid("param").id));
		},
	);
