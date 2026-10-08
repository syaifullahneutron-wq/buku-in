import { S3Client } from "@aws-sdk/client-s3";
import { env } from "@repo/env";

export function isStorageConfigured(): boolean {
	return Boolean(
		env.S3_BUCKET &&
			env.S3_ENDPOINT &&
			env.S3_ACCESS_KEY_ID &&
			env.S3_SECRET_ACCESS_KEY,
	);
}

export function isPublicStorageConfigured(): boolean {
	return isStorageConfigured() && Boolean(env.S3_PUBLIC_URL);
}

let cachedClient: S3Client | null = null;

export function getS3Client(): S3Client {
	if (!isStorageConfigured()) {
		throw new Error("Storage is not configured");
	}

	if (cachedClient) {
		return cachedClient;
	}

	cachedClient = new S3Client({
		region: env.S3_REGION ?? "auto",
		endpoint: env.S3_ENDPOINT,
		credentials: {
			accessKeyId: env.S3_ACCESS_KEY_ID!,
			secretAccessKey: env.S3_SECRET_ACCESS_KEY!,
		},
		forcePathStyle: true,
	});

	return cachedClient;
}

export function getBucket(): string {
	if (!env.S3_BUCKET) {
		throw new Error("S3_BUCKET is not configured");
	}
	return env.S3_BUCKET;
}
