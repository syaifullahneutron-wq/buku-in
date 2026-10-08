"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { FileIcon, HardDrive, Trash2, Upload } from "lucide-react";
import { Button } from "@repo/ui/button";
import { Input } from "@repo/ui/input";
import { ScrollArea } from "@repo/ui/scroll-area";
import { Skeleton } from "@repo/ui/skeleton";
import { cn } from "@repo/ui/cn";

import { api, handle } from "@/lib/api";
import { useDeleteFile } from "../../_hooks/useDeleteFile";
import { useUploadFile } from "../../_hooks/useUploadFile";
import { useFiles, type StorageFile } from "../../_hooks/useFiles";

function formatBytes(size: number | null) {
	if (size == null) return "—";
	if (size < 1024) return `${size} B`;
	if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
	return `${(size / (1024 * 1024)).toFixed(1)} MB`;
}

function FilePreview({ file }: { file: StorageFile }) {
	const [url, setUrl] = useState<string | null>(null);
	const isImage = file.contentType.startsWith("image/");

	useEffect(() => {
		if (!isImage) return;

		let cancelled = false;

		handle<{ url: string }>(
			api.storage.signed.$get({
				query: { path: file.path },
			}),
		)
			.then((result) => {
				if (!cancelled) setUrl(result.url);
			})
			.catch(() => {
				if (!cancelled) setUrl(null);
			});

		return () => {
			cancelled = true;
		};
	}, [file.path, isImage]);

	if (!isImage) {
		return (
			<div className="flex size-12 items-center justify-center rounded-md border bg-muted">
				<FileIcon className="size-5 text-muted-foreground" />
			</div>
		);
	}

	if (!url) {
		return <Skeleton className="size-12 rounded-md" />;
	}

	return (
		// eslint-disable-next-line @next/next/no-img-element
		<img
			src={url}
			alt={file.filename}
			className="size-12 rounded-md object-cover"
		/>
	);
}

export function StoragePage() {
	const t = useTranslations("storage");
	const { data, isLoading, error, isError } = useFiles();
	const upload = useUploadFile();
	const remove = useDeleteFile();
	const [selectedName, setSelectedName] = useState<string | null>(null);

	const files = data?.files ?? [];

	return (
		<section className="flex h-[calc(100vh-4rem)] flex-col gap-4 p-4 md:p-6">
			<div className="space-y-1">
				<h1 className="text-2xl font-semibold tracking-tight md:text-3xl">
					{t("title")}
				</h1>
				<p className="text-sm text-muted-foreground">{t("description")}</p>
			</div>

			<div className="rounded-lg border bg-muted/20 p-4">
				<label
					className={cn(
						"flex cursor-pointer flex-col items-center justify-center gap-3 rounded-lg border border-dashed px-4 py-8 transition-colors",
						"hover:border-foreground/40 hover:bg-background/60",
						upload.isPending && "pointer-events-none opacity-60",
					)}
				>
					<div className="flex size-10 items-center justify-center rounded-full bg-background border">
						<Upload className="size-4" />
					</div>
					<div className="space-y-1 text-center">
						<p className="text-sm font-medium">
							{upload.isPending ? t("uploading") : t("dropHint")}
						</p>
						<p className="text-xs text-muted-foreground">
							{t("formats")}
						</p>
						{selectedName ? (
							<p className="text-xs text-muted-foreground">
								{selectedName}
							</p>
						) : null}
					</div>
					<Input
						type="file"
						className="sr-only"
						accept="image/jpeg,image/png,image/gif,image/webp,application/pdf,text/plain"
						disabled={upload.isPending}
						onChange={(event) => {
							const file = event.target.files?.[0];
							event.target.value = "";
							if (!file) return;
							setSelectedName(file.name);
							upload.mutate(file, {
								onSettled: () => setSelectedName(null),
							});
						}}
					/>
				</label>
			</div>

			{isError ? (
				<p className="text-sm text-destructive" role="alert">
					{error instanceof Error ? error.message : t("loadFailed")}
				</p>
			) : null}

			<div className="flex min-h-0 flex-1 flex-col gap-2">
				<div className="flex items-center gap-2 text-sm text-muted-foreground">
					<HardDrive className="size-4" />
					<span>{t("yourFiles")}</span>
				</div>

				<ScrollArea className="min-h-0 flex-1 rounded-lg border bg-muted/30">
					<div className="flex flex-col gap-2 p-3">
						{isLoading ? (
							Array.from({ length: 3 }).map((_, index) => (
								<Skeleton
									key={index}
									className="h-16 w-full rounded-md"
								/>
							))
						) : files.length === 0 ? (
							<p className="py-12 text-center text-sm text-muted-foreground">
								{t("empty")}
							</p>
						) : (
							files.map((file) => (
								<div
									key={file.id}
									className="flex items-center gap-3 rounded-md border bg-background px-3 py-2"
								>
									<FilePreview file={file} />
									<div className="min-w-0 flex-1">
										<p className="truncate text-sm font-medium">
											{file.filename}
										</p>
										<p className="text-xs text-muted-foreground">
											{file.contentType} ·{" "}
											{formatBytes(file.size)}
										</p>
									</div>
									<Button
										type="button"
										variant="ghost"
										size="icon"
										className="shrink-0 text-muted-foreground hover:text-destructive"
										disabled={
											remove.isPending &&
											remove.variables === file.id
										}
										onClick={() => remove.mutate(file.id)}
										aria-label={t("delete")}
									>
										<Trash2 className="size-4" />
									</Button>
								</div>
							))
						)}
					</div>
				</ScrollArea>
			</div>
		</section>
	);
}
