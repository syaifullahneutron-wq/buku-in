import { z } from "zod";

const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB

export const allowedContentTypes = [
	"image/jpeg",
	"image/png",
	"image/gif",
	"image/webp",
	"application/pdf",
	"text/plain",
] as const;

export const uploadFileSchema = z.object({
	filename: z
		.string({ message: "Filename is required" })
		.trim()
		.min(1, "Filename is required")
		.max(255, "Filename is too long"),
	contentType: z.enum(allowedContentTypes, {
		message: "Unsupported file type",
	}),
	size: z.coerce
		.number({ message: "File size is required" })
		.int()
		.positive("File size must be positive")
		.max(MAX_UPLOAD_BYTES, "File must be 10 MB or smaller")
		.optional(),
});

export const confirmUploadSchema = z.object({
	fileId: z.string({ message: "File id is required" }).min(1),
});

export const getObjectUrlSchema = z.object({
	path: z
		.string({ message: "Path is required" })
		.trim()
		.min(1, "Path is required")
		.max(512, "Path is too long"),
});

export const fileIdParamSchema = z.object({
	id: z.string({ message: "File id is required" }).min(1),
});

export type UploadFileData = z.infer<typeof uploadFileSchema>;
export type ConfirmUploadData = z.infer<typeof confirmUploadSchema>;
export type GetObjectUrlData = z.infer<typeof getObjectUrlSchema>;
