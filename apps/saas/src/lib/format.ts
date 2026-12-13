const idr = new Intl.NumberFormat("id-ID", {
	style: "currency",
	currency: "IDR",
	maximumFractionDigits: 0,
});

/** Rp1.500.000 */
export function formatRupiah(value: number | null | undefined): string {
	return idr.format(value ?? 0).replace(/\s/g, "");
}

const dateOnly = /^\d{4}-\d{2}-\d{2}$/;

/** DD/MM/YYYY */
export function formatDate(value: string | Date | null | undefined): string {
	if (!value) return "-";
	// A plain YYYY-MM-DD is a calendar day, not an instant: parse it locally so
	// it never shifts a day in another timezone.
	const date =
		typeof value === "string"
			? new Date(dateOnly.test(value) ? `${value}T00:00:00` : value)
			: value;
	return date.toLocaleDateString("id-ID", {
		day: "2-digit",
		month: "2-digit",
		year: "numeric",
	});
}

/** YYYY-MM-DD for <input type="date">, using local calendar fields. */
export function toDateInput(value: string | Date | null | undefined): string {
	if (!value) return "";
	if (typeof value === "string" && dateOnly.test(value)) return value;
	const date = typeof value === "string" ? new Date(value) : value;
	const month = String(date.getMonth() + 1).padStart(2, "0");
	const day = String(date.getDate()).padStart(2, "0");
	return `${date.getFullYear()}-${month}-${day}`;
}
