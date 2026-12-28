import { invalidDate, requireText } from "./letter-common.ts";
import { calculateItems, type QuotationItem } from "./quotation.ts";

export interface InvoiceInput {
	nomor: string;
	tanggal: string;
	jatuhTempo: string;
	penjual: string;
	pembeli: string;
	barang: QuotationItem[];
	pajakPersen: number | null;
	diskon: number;
}

export function buildInvoice(input: InvoiceInput) {
	const { errors, totals } = calculateItems(
		input.barang,
		input.pajakPersen,
		input.diskon
	);
	errors.push(
		...requireText(input, [
			{ key: "nomor", label: "Nomor invoice" },
			{ key: "tanggal", label: "Tanggal invoice" },
			{ key: "jatuhTempo", label: "Jatuh tempo" },
			{ key: "penjual", label: "Penjual" },
			{ key: "pembeli", label: "Pembeli" },
		]),
		...invalidDate(input.tanggal, "Tanggal invoice"),
		...invalidDate(input.jatuhTempo, "Jatuh tempo")
	);
	if (!errors.length && input.jatuhTempo < input.tanggal)
		errors.push("Jatuh tempo tidak boleh sebelum tanggal invoice.");
	return { errors, totals: errors.length ? null : totals };
}
