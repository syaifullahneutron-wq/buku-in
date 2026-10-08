"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { allowedContentTypes } from "@repo/validations/storage";

import { api, handle } from "@/lib/api";
import { filesQueryKey, type StorageFile } from "./useFiles";

type UploadResponse = {
	fileId: string;
	path: string;
	url: string;
	file: StorageFile;
};

type ConfirmResponse = {
	file: StorageFile;
};

function isAllowedContentType(
	value: string,
): value is (typeof allowedContentTypes)[number] {
	return (allowedContentTypes as readonly string[]).includes(value);
}

export function useUploadFile() {
	const t = useTranslations("storage");
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: async (file: File) => {
			if (!isAllowedContentType(file.type)) {
				throw new Error(t("unsupportedType"));
			}

			const upload = await handle<UploadResponse>(
				api.storage.upload.$get({
					query: {
						filename: file.name,
						contentType: file.type,
						size: String(file.size),
					},
				}),
			);

			const putResponse = await fetch(upload.url, {
				method: "PUT",
				body: file,
				headers: {
					"Content-Type": file.type,
				},
			});

			if (!putResponse.ok) {
				throw new Error(t("uploadFailed"));
			}

			return handle<ConfirmResponse>(
				api.storage.confirm.$post({
					json: { fileId: upload.fileId },
				}),
			);
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: filesQueryKey });
			toast.success(t("uploadSuccess"));
		},
		onError: (error) => {
			toast.error(
				error instanceof Error ? error.message : t("uploadFailed"),
			);
		},
	});
}
