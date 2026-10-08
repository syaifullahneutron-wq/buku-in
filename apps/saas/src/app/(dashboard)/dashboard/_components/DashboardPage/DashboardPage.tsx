"use client";
import React from "react";
import { PaymentSuccessDialog } from "@/components/dashboard/PaymentSuccessDialog/PaymentSuccessDialog";
import { useTranslations } from "next-intl";

type DashboardPageProps = {
	searchParams?: {
		billing?: string;
	};
};

export function DashboardPage({ searchParams }: DashboardPageProps) {
	const t = useTranslations("dashboard");

	return (
		<section className="flex flex-col gap-2">
			<h1 className="p-4 text-2xl font-semibold tracking-tight md:text-3xl">
				{t("title")}
			</h1>
			<div className="px-4 space-y-4 h-screen">{t("welcome")}</div>
			<PaymentSuccessDialog billing={searchParams?.billing} />
		</section>
	);
}
