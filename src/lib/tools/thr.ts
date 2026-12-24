export interface ThrInput {
	gajiPokok: number;
	tunjanganTetap: number;
	masaKerjaBulan: number;
}

export type ThrStatus = "full" | "prorated" | "ineligible" | "invalid";

export interface ThrResult {
	status: ThrStatus;
	upahTetap: number;
	thrAmount: number;
	formula: string;
	message: string;
	error?: string;
}

export function formatIdr(amount: number): string {
	const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
	return new Intl.NumberFormat("id-ID", {
		style: "currency",
		currency: "IDR",
		maximumFractionDigits: 0,
	}).format(safe);
}

export function parseIdrInput(raw: string): number {
	const trimmed = raw.trim();
	if (trimmed === "") return 0;
	if (!/^\d{1,3}(\.\d{3})*$|^\d+$/.test(trimmed)) {
		return Number.NaN;
	}
	return Number(trimmed.replace(/\./g, ""));
}

/** Merapikan ketikan atau tempelan menjadi angka bertitik ribuan. */
export function formatIdrInput(raw: string): string {
	const digits = raw
		.replace(/,\d{1,2}$/, "")
		.replace(/\D/g, "")
		.replace(/^0+(?=\d)/, "");
	return digits.replace(/\B(?=(\d{3})+$)/g, ".");
}

export function calculateThr(input: ThrInput): ThrResult {
	const { gajiPokok, tunjanganTetap, masaKerjaBulan } = input;

	if (
		!Number.isFinite(gajiPokok) ||
		!Number.isFinite(tunjanganTetap) ||
		!Number.isFinite(masaKerjaBulan)
	) {
		return {
			status: "invalid",
			upahTetap: 0,
			thrAmount: 0,
			formula: "-",
			message: "Masukkan angka yang valid pada semua kolom.",
			error: "invalid_number",
		};
	}

	if (gajiPokok < 0 || tunjanganTetap < 0 || masaKerjaBulan < 0) {
		return {
			status: "invalid",
			upahTetap: 0,
			thrAmount: 0,
			formula: "-",
			message:
				"Gaji, tunjangan tetap, dan masa kerja tidak boleh bernilai negatif.",
			error: "negative_value",
		};
	}

	const upahTetap = Math.round(gajiPokok + tunjanganTetap);

	if (masaKerjaBulan < 1) {
		return {
			status: "ineligible",
			upahTetap,
			thrAmount: 0,
			formula: "Masa kerja < 1 bulan = Rp0",
			message:
				"Berdasarkan Permenaker No. 6 Tahun 2016, pekerja dengan masa kerja terus-menerus kurang dari 1 bulan belum berhak atas THR keagamaan.",
		};
	}

	if (masaKerjaBulan >= 12) {
		return {
			status: "full",
			upahTetap,
			thrAmount: upahTetap,
			formula: "1 × upah tetap bulanan",
			message:
				"Pekerja dengan masa kerja 12 bulan terus-menerus atau lebih berhak atas THR penuh sebesar 1 bulan upah (gaji pokok + tunjangan tetap).",
		};
	}

	const thrAmount = Math.round((masaKerjaBulan / 12) * upahTetap);
	return {
		status: "prorated",
		upahTetap,
		thrAmount,
		formula: `(${masaKerjaBulan} / 12) × ${formatIdr(upahTetap)}`,
		message:
			"Pekerja dengan masa kerja 1 sampai kurang dari 12 bulan berhak atas THR proporsional sesuai masa kerja.",
	};
}
