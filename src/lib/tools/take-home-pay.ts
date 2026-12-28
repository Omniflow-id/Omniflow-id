import {
	calculateMonthlyTer,
	PTKP_STATUSES,
	type PtkpStatus,
	type TerCategory,
} from "./pph21.ts";
import {
	describeNominal,
	getRegionPage,
	getRegionRow,
	UMK_DATASET,
} from "./umk.ts";

export const BPJS_KESEHATAN_CAP = 12_000_000;
export const JP_WAGE_CAP = 11_086_300;
export const JP_WAGE_CAP_EFFECTIVE = "Maret 2026";
export const JP_WAGE_CAP_SOURCE_URL =
	"https://x.com/BPJSTKinfo/status/2028716698040193046";
export const JP_WAGE_CAP_SOURCE_LABEL =
	"BPJS Ketenagakerjaan @BPJSTKinfo, 3 Maret 2026";

export const MAX_UPAH = 1_000_000_000_000;
export const MAX_TANGGUNGAN_TAMBAHAN = 20;

export const JKK_KELAS = [
	"sangat-rendah",
	"rendah",
	"sedang",
	"tinggi",
	"sangat-tinggi",
] as const;

export type JkkKelas = (typeof JKK_KELAS)[number];

export const JKK_RATES: Record<JkkKelas, number> = {
	"sangat-rendah": 0.0024,
	rendah: 0.0054,
	sedang: 0.0089,
	tinggi: 0.0127,
	"sangat-tinggi": 0.0174,
};

export const JKK_LABELS: Record<JkkKelas, string> = {
	"sangat-rendah": "Sangat rendah (0,24%)",
	rendah: "Rendah (0,54%)",
	sedang: "Sedang (0,89%)",
	tinggi: "Tinggi (1,27%)",
	"sangat-tinggi": "Sangat tinggi (1,74%)",
};

export const POPULAR_UMK_SLUGS = [
	{ slug: "dki-jakarta", label: "Jakarta" },
	{ slug: "kabupaten-bekasi", label: "Cikarang / Kab. Bekasi" },
	{ slug: "kota-depok", label: "Depok" },
	{ slug: "kota-tangerang", label: "Tangerang" },
	{ slug: "kota-surabaya", label: "Surabaya" },
] as const;

export interface TakeHomePayInput {
	gajiPokok: number;
	tunjanganTetap?: number;
	statusPtkp: PtkpStatus;
	jkkKelas: JkkKelas;
	ikutBpjsKesehatan: boolean;
	ikutJp: boolean;
	tanggunganTambahan?: number;
}

export interface TakeHomePayResult {
	status: "valid" | "invalid";
	message?: string;
	gajiPokok: number;
	tunjanganTetap: number;
	upahSebulan: number;
	statusPtkp: PtkpStatus;
	terCategory: TerCategory;
	terRateBasisPoints: number;
	kesehatanDasar: number;
	jpDasar: number;
	karyawan: {
		bpjsKesehatan: number;
		bpjsKesehatanTambahan: number;
		jht: number;
		jp: number;
		pph21: number;
		total: number;
	};
	perusahaan: {
		bpjsKesehatan: number;
		jht: number;
		jp: number;
		jkk: number;
		jkm: number;
		total: number;
	};
	pph21Bruto: number;
	takeHomePay: number;
	totalBiayaKaryawan: number;
}

const EMPTY_RESULT: TakeHomePayResult = {
	status: "invalid",
	gajiPokok: 0,
	tunjanganTetap: 0,
	upahSebulan: 0,
	statusPtkp: "TK/0",
	terCategory: "A",
	terRateBasisPoints: 0,
	kesehatanDasar: 0,
	jpDasar: 0,
	karyawan: {
		bpjsKesehatan: 0,
		bpjsKesehatanTambahan: 0,
		jht: 0,
		jp: 0,
		pph21: 0,
		total: 0,
	},
	perusahaan: {
		bpjsKesehatan: 0,
		jht: 0,
		jp: 0,
		jkk: 0,
		jkm: 0,
		total: 0,
	},
	pph21Bruto: 0,
	takeHomePay: 0,
	totalBiayaKaryawan: 0,
};

function invalid(message: string, statusPtkp: PtkpStatus): TakeHomePayResult {
	return { ...EMPTY_RESULT, statusPtkp, message };
}

function isPtkpStatus(value: string): value is PtkpStatus {
	return (PTKP_STATUSES as readonly string[]).includes(value);
}

function isJkkKelas(value: string): value is JkkKelas {
	return (JKK_KELAS as readonly string[]).includes(value);
}

function readAmount(
	value: number,
	label: string,
	allowZero: boolean
): { ok: true; amount: number } | { ok: false; message: string } {
	if (!Number.isFinite(value)) {
		return { ok: false, message: `${label} harus berupa angka.` };
	}
	if (value < 0) {
		return { ok: false, message: `${label} tidak boleh negatif.` };
	}
	if (!allowZero && value === 0) {
		return { ok: false, message: `${label} harus lebih dari 0.` };
	}
	if (value > MAX_UPAH) {
		return {
			ok: false,
			message: `${label} melebihi batas yang bisa dihitung.`,
		};
	}
	return { ok: true, amount: value };
}

function roundPercent(base: number, rate: number): number {
	return Math.round(base * rate);
}

export function calculateTakeHomePay(
	input: TakeHomePayInput
): TakeHomePayResult {
	const statusPtkp = isPtkpStatus(input.statusPtkp) ? input.statusPtkp : "TK/0";
	if (!isPtkpStatus(input.statusPtkp)) {
		return invalid("Status PTKP tidak dikenali.", statusPtkp);
	}
	if (!isJkkKelas(input.jkkKelas)) {
		return invalid("Tingkat risiko JKK tidak dikenali.", statusPtkp);
	}

	const gaji = readAmount(input.gajiPokok, "Gaji pokok", false);
	if (!gaji.ok) return invalid(gaji.message, statusPtkp);

	const tunjangan = readAmount(
		input.tunjanganTetap ?? 0,
		"Tunjangan tetap",
		true
	);
	if (!tunjangan.ok) return invalid(tunjangan.message, statusPtkp);

	const tambahanRaw = input.tanggunganTambahan ?? 0;
	if (!Number.isFinite(tambahanRaw) || !Number.isInteger(tambahanRaw)) {
		return invalid(
			"Jumlah tanggungan tambahan harus bilangan bulat.",
			statusPtkp
		);
	}
	if (tambahanRaw < 0) {
		return invalid(
			"Jumlah tanggungan tambahan tidak boleh negatif.",
			statusPtkp
		);
	}
	if (tambahanRaw > MAX_TANGGUNGAN_TAMBAHAN) {
		return invalid(
			`Jumlah tanggungan tambahan maksimal ${MAX_TANGGUNGAN_TAMBAHAN} orang.`,
			statusPtkp
		);
	}

	const upahSebulan = gaji.amount + tunjangan.amount;
	if (upahSebulan > MAX_UPAH) {
		return invalid(
			"Gaji pokok ditambah tunjangan tetap melebihi batas yang bisa dihitung.",
			statusPtkp
		);
	}

	const kesehatanDasar = Math.min(upahSebulan, BPJS_KESEHATAN_CAP);
	const jpDasar = Math.min(upahSebulan, JP_WAGE_CAP);
	const ikutKesehatan = Boolean(input.ikutBpjsKesehatan);
	const ikutJp = Boolean(input.ikutJp);
	const tambahanOrang = ikutKesehatan ? tambahanRaw : 0;

	const kesehatanKaryawan = ikutKesehatan
		? roundPercent(kesehatanDasar, 0.01)
		: 0;
	const kesehatanTambahan = roundPercent(kesehatanDasar, 0.01) * tambahanOrang;
	const kesehatanPerusahaan = ikutKesehatan
		? roundPercent(kesehatanDasar, 0.04)
		: 0;
	const jhtKaryawan = roundPercent(upahSebulan, 0.02);
	const jhtPerusahaan = roundPercent(upahSebulan, 0.037);
	const jpKaryawan = ikutJp ? roundPercent(jpDasar, 0.01) : 0;
	const jpPerusahaan = ikutJp ? roundPercent(jpDasar, 0.02) : 0;
	const jkk = roundPercent(upahSebulan, JKK_RATES[input.jkkKelas]);
	const jkm = roundPercent(upahSebulan, 0.003);

	// Premi yang dibayar perusahaan (JKK, JKM, BPJS Kesehatan) masuk bruto TER.
	const pph21Bruto = upahSebulan + kesehatanPerusahaan + jkk + jkm;
	const ter = calculateMonthlyTer(statusPtkp, pph21Bruto);
	if (ter.status !== "valid") {
		return invalid(
			ter.message ?? "PPh 21 tidak bisa dihitung dari angka ini.",
			statusPtkp
		);
	}

	const potonganKaryawan =
		kesehatanKaryawan + kesehatanTambahan + jhtKaryawan + jpKaryawan + ter.tax;
	const bebanPerusahaan =
		kesehatanPerusahaan + jhtPerusahaan + jpPerusahaan + jkk + jkm;

	return {
		status: "valid",
		gajiPokok: gaji.amount,
		tunjanganTetap: tunjangan.amount,
		upahSebulan,
		statusPtkp,
		terCategory: ter.category,
		terRateBasisPoints: ter.rateBasisPoints,
		kesehatanDasar: ikutKesehatan ? kesehatanDasar : 0,
		jpDasar: ikutJp ? jpDasar : 0,
		karyawan: {
			bpjsKesehatan: kesehatanKaryawan,
			bpjsKesehatanTambahan: kesehatanTambahan,
			jht: jhtKaryawan,
			jp: jpKaryawan,
			pph21: ter.tax,
			total: potonganKaryawan,
		},
		perusahaan: {
			bpjsKesehatan: kesehatanPerusahaan,
			jht: jhtPerusahaan,
			jp: jpPerusahaan,
			jkk,
			jkm,
			total: bebanPerusahaan,
		},
		pph21Bruto,
		takeHomePay: upahSebulan - potonganKaryawan,
		totalBiayaKaryawan: upahSebulan + bebanPerusahaan,
	};
}

export interface UmkPrefill {
	slug: string;
	label: string;
	jenis: "UMP" | "UMK";
	nominal: number;
	nominalLabel: string;
	gajiPokok: number;
}

export function resolveUmkPrefill(slug: string): UmkPrefill | null {
	const page = getRegionPage(slug);
	if (!page) return null;
	const row = getRegionRow(UMK_DATASET, page, 2027);
	if (!row || row.verifikasi !== "ok" || !row.nominal) return null;
	const display = describeNominal(UMK_DATASET, row);
	if (display.kind !== "nominal" || !display.formatted) return null;
	const nominal = Number(row.nominal);
	if (!Number.isFinite(nominal) || nominal <= 0) return null;
	return {
		slug: page.slug,
		label: page.label,
		jenis: page.jenis,
		nominal,
		nominalLabel: display.formatted,
		gajiPokok: Math.round(nominal),
	};
}

export function formatGajiInput(amount: number): string {
	const digits = String(Math.round(amount));
	return digits.replace(/\B(?=(\d{3})+$)/g, ".");
}
