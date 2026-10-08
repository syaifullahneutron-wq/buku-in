"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { api, handle } from "@/lib/api";
import { filesQueryKey, type StorageFile } from "./useFiles";

export function useDeleteFile() {
	const t = useTranslations("storage");
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (fileId: string) =>
			handle<{ file: StorageFile }>(
				api.storage[":id"].$delete({
					param: { id: fileId },
				}),
			),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: filesQueryKey });
			toast.success(t("deleteSuccess"));
		},
		onError: (error) => {
			toast.error(
				error instanceof Error ? error.message : t("deleteFailed"),
			);
		},
	});
}
