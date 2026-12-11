const idr = new Intl.NumberFormat("id-ID", {
	style: "currency",
	currency: "IDR",
	maximumFractionDigits: 0,
});

/** Rp1.500.000 */
export function formatRupiah(value: number | null | undefined): string {
	return idr.format(value ?? 0).replace(/\s/g, "");
}

/** DD/MM/YYYY */
export function formatDate(value: string | Date | null | undefined): string {
	if (!value) return "-";
	const date = typeof value === "string" ? new Date(value) : value;
	return date.toLocaleDateString("id-ID", {
		day: "2-digit",
		month: "2-digit",
		year: "numeric",
	});
}

/** YYYY-MM-DD for <input type="date"> */
export function toDateInput(value: string | Date | null | undefined): string {
	if (!value) return "";
	const date = typeof value === "string" ? new Date(value) : value;
	return date.toISOString().slice(0, 10);
}
