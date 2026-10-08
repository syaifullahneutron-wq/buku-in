"use client";

import { useQuery } from "@tanstack/react-query";

import { api, handle } from "@/lib/api";

export type StorageFile = {
	id: string;
	path: string;
	filename: string;
	contentType: string;
	size: number | null;
	status: "PENDING" | "READY" | "DELETED";
	createdAt: string;
	updatedAt: string;
};

export const filesQueryKey = ["storage", "files"] as const;

export function useFiles() {
	return useQuery({
		queryKey: filesQueryKey,
		queryFn: () => handle<{ files: StorageFile[] }>(api.storage.$get()),
		retry: false,
		staleTime: 30 * 1000,
	});
}
