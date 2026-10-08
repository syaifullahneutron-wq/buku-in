import { db, $Enums } from "@repo/database";
import {
	deleteObject,
	getPublicUrl,
	getSignedUrl,
	getUploadUrl,
	isPublicStorageConfigured,
	isStorageConfigured,
} from "@repo/storage";
import type {
	ConfirmUploadData,
	GetObjectUrlData,
	UploadFileData,
} from "@repo/validations/storage";
import { fail } from "../../lib/http";

function assertStorageConfigured() {
	if (!isStorageConfigured()) {
		fail(503, "Storage is not configured");
	}
}

function extensionFromFilename(filename: string): string {
	const parts = filename.split(".");
	if (parts.length < 2) return "bin";
	const ext = parts.at(-1)?.toLowerCase().replace(/[^a-z0-9]/g, "");
	return ext && ext.length > 0 ? ext : "bin";
}

function serializeFile(file: {
	id: string;
	path: string;
	filename: string;
	contentType: string;
	size: number | null;
	status: $Enums.FileStatus;
	createdAt: Date;
	updatedAt: Date;
}) {
	return {
		id: file.id,
		path: file.path,
		filename: file.filename,
		contentType: file.contentType,
		size: file.size,
		status: file.status,
		createdAt: file.createdAt.toISOString(),
		updatedAt: file.updatedAt.toISOString(),
	};
}

export async function createUploadUrl(userId: string, data: UploadFileData) {
	assertStorageConfigured();

	const ext = extensionFromFilename(data.filename);
	const path = `users/${userId}/${crypto.randomUUID()}.${ext}`;

	const file = await db.file.create({
		data: {
			userId,
			path,
			filename: data.filename,
			contentType: data.contentType,
			size: data.size ?? null,
			status: $Enums.FileStatus.PENDING,
		},
	});

	const { url } = await getUploadUrl({
		path,
		contentType: data.contentType,
	});

	return {
		fileId: file.id,
		path: file.path,
		url,
		file: serializeFile(file),
	};
}

export async function confirmUpload(userId: string, data: ConfirmUploadData) {
	assertStorageConfigured();

	const file = await db.file.findFirst({
		where: {
			id: data.fileId,
			userId,
			status: { in: [$Enums.FileStatus.PENDING, $Enums.FileStatus.READY] },
		},
	});

	if (!file) {
		fail(404, "File not found");
	}

	const updated = await db.file.update({
		where: { id: file.id },
		data: { status: $Enums.FileStatus.READY },
	});

	return { file: serializeFile(updated) };
}

export async function listFiles(userId: string) {
	assertStorageConfigured();

	const files = await db.file.findMany({
		where: {
			userId,
			status: $Enums.FileStatus.READY,
		},
		orderBy: { createdAt: "desc" },
	});

	return { files: files.map(serializeFile) };
}

async function getOwnedFile(userId: string, path: string) {
	const file = await db.file.findFirst({
		where: {
			path,
			userId,
			status: $Enums.FileStatus.READY,
		},
	});

	if (!file) {
		fail(404, "File not found");
	}

	return file;
}

export async function createSignedUrl(userId: string, data: GetObjectUrlData) {
	assertStorageConfigured();
	const file = await getOwnedFile(userId, data.path);
	const { url } = await getSignedUrl({ path: file.path });
	return { url, path: file.path, fileId: file.id };
}

export async function createPublicUrl(userId: string, data: GetObjectUrlData) {
	assertStorageConfigured();

	if (!isPublicStorageConfigured()) {
		fail(503, "Public storage URL is not configured");
	}

	const file = await getOwnedFile(userId, data.path);
	const { url } = getPublicUrl({ path: file.path });
	return { url, path: file.path, fileId: file.id };
}

export async function deleteFile(userId: string, fileId: string) {
	assertStorageConfigured();

	const file = await db.file.findFirst({
		where: {
			id: fileId,
			userId,
			status: { not: $Enums.FileStatus.DELETED },
		},
	});

	if (!file) {
		fail(404, "File not found");
	}

	try {
		await deleteObject(file.path);
	} catch {
		fail(500, "Failed to delete file from storage");
	}

	const updated = await db.file.update({
		where: { id: file.id },
		data: { status: $Enums.FileStatus.DELETED },
	});

	return { file: serializeFile(updated) };
}
