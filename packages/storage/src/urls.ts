import {
	DeleteObjectCommand,
	GetObjectCommand,
	PutObjectCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl as createPresignedUrl } from "@aws-sdk/s3-request-presigner";
import { env } from "@repo/env";

import { getBucket, getS3Client } from "./client";

const DEFAULT_EXPIRES_IN = 60 * 15; // 15 minutes

export type ObjectUrlOptions = {
	path: string;
	expiresIn?: number;
};

export type UploadUrlOptions = ObjectUrlOptions & {
	contentType: string;
};

export async function getUploadUrl({
	path,
	contentType,
	expiresIn = DEFAULT_EXPIRES_IN,
}: UploadUrlOptions): Promise<{ url: string; path: string }> {
	const client = getS3Client();
	const command = new PutObjectCommand({
		Bucket: getBucket(),
		Key: path,
		ContentType: contentType,
	});

	const url = await createPresignedUrl(client, command, { expiresIn });
	return { url, path };
}

export async function getSignedUrl({
	path,
	expiresIn = DEFAULT_EXPIRES_IN,
}: ObjectUrlOptions): Promise<{ url: string; path: string }> {
	const client = getS3Client();
	const command = new GetObjectCommand({
		Bucket: getBucket(),
		Key: path,
	});

	const url = await createPresignedUrl(client, command, { expiresIn });
	return { url, path };
}

export async function getDeleteUrl({
	path,
	expiresIn = DEFAULT_EXPIRES_IN,
}: ObjectUrlOptions): Promise<{ url: string; path: string }> {
	const client = getS3Client();
	const command = new DeleteObjectCommand({
		Bucket: getBucket(),
		Key: path,
	});

	const url = await createPresignedUrl(client, command, { expiresIn });
	return { url, path };
}

export function getPublicUrl({
	path,
}: {
	path: string;
}): { url: string; path: string } {
	const base = env.S3_PUBLIC_URL;
	if (!base) {
		throw new Error("S3_PUBLIC_URL is not configured");
	}

	const normalized = base.replace(/\/$/, "");
	return { url: `${normalized}/${path}`, path };
}

export async function deleteObject(path: string): Promise<void> {
	const client = getS3Client();
	await client.send(
		new DeleteObjectCommand({
			Bucket: getBucket(),
			Key: path,
		}),
	);
}
