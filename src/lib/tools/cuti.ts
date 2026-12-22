import { akhirSetelahBulan, hitungMasaKerja } from "./pkwt.ts";

export type SistemKerjaCuti = "6-hari" | "5-hari";

export interface CutiInput {
	tanggalMulai: string;
	tanggalAcuan: string;
	hakCutiTahunan: number;
	cutiTerpakai: number;
	sisaTahunLalu: number;
	sistemKerja: SistemKerjaCuti;
	upahPokok: number;
	tunjanganTetap: number;
}

export interface CutiError {
	field: string;
	message: string;
}

export interface CutiResult {
	status: "valid" | "invalid";
	errors: CutiError[];
	masaKerja: { tahun: number; bulan: number; hari: number };
	berhakCutiTahunan: boolean;
	tanggalBerhakCuti: string;
	periodeMulai: string | null;
	periodeAkhir: string | null;
	sisaCuti: number;
	cutiMinus: boolean;
	hakDiBawahMinimum: boolean;
	istirahatPanjangTerakhir: string | null;
	istirahatPanjangBerikutnya: string;
	pembagi: number;
	upahSehari: number;
	uangPengganti: number;
}

function geserHari(ymd: string, hari: number): string {
	const [y, m, d] = ymd.split("-").map(Number);
	return new Date(Date.UTC(y, m - 1, d + hari)).toISOString().slice(0, 10);
}

function hariSetelah(ymd: string): string {
	const [y, m, d] = ymd.split("-").map(Number);
	return new Date(Date.UTC(y, m - 1, d + 1)).toISOString().slice(0, 10);
}

function validDate(value: string): boolean {
	const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec((value ?? "").trim());
	if (!match) return false;
	const date = new Date(
		Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
	);
	return date.toISOString().slice(0, 10) === value.trim();
}

export function ulangTahunKerja(mulai: string, tahun: number): string {
	return hariSetelah(akhirSetelahBulan(mulai, tahun * 12));
}

export function akhirCutiMelahirkan(mulai: string, bulan: 3 | 6): string {
	return validDate(mulai) ? akhirSetelahBulan(mulai.trim(), bulan) : "";
}

export function hitungCuti(input: CutiInput): CutiResult {
	const errors: CutiError[] = [];
	const bulat = (field: string, value: number, label: string) => {
		if (!Number.isInteger(value) || value < 0) {
			errors.push({
				field,
				message: `${label} harus bilangan bulat 0 atau lebih.`,
			});
		}
	};
	if (!validDate(input.tanggalMulai)) {
		errors.push({
			field: "tanggalMulai",
			message: "Tanggal mulai kerja tidak valid.",
		});
	}
	if (!validDate(input.tanggalAcuan)) {
		errors.push({
			field: "tanggalAcuan",
			message: "Tanggal hitung tidak valid.",
		});
	}
	if (
		errors.length === 0 &&
		input.tanggalAcuan.trim() < input.tanggalMulai.trim()
	) {
		errors.push({
			field: "tanggalAcuan",
			message:
				"Tanggal hitung tidak boleh lebih awal dari tanggal mulai kerja.",
		});
	}
	bulat("hakCutiTahunan", input.hakCutiTahunan, "Hak cuti tahunan");
	bulat("cutiTerpakai", input.cutiTerpakai, "Cuti terpakai");
	bulat("sisaTahunLalu", input.sisaTahunLalu, "Sisa cuti tahun lalu");
	for (const [field, value, label] of [
		["upahPokok", input.upahPokok, "Upah pokok"],
		["tunjanganTetap", input.tunjanganTetap, "Tunjangan tetap"],
	] as const) {
		if (!Number.isFinite(value) || value < 0) {
			errors.push({ field, message: `${label} tidak valid.` });
		}
	}

	const pembagi = input.sistemKerja === "6-hari" ? 25 : 21;
	if (errors.length > 0) {
		return {
			status: "invalid",
			errors,
			masaKerja: { tahun: 0, bulan: 0, hari: 0 },
			berhakCutiTahunan: false,
			tanggalBerhakCuti: "",
			periodeMulai: null,
			periodeAkhir: null,
			sisaCuti: 0,
			cutiMinus: false,
			hakDiBawahMinimum: false,
			istirahatPanjangTerakhir: null,
			istirahatPanjangBerikutnya: "",
			pembagi,
			upahSehari: 0,
			uangPengganti: 0,
		};
	}

	const mulai = input.tanggalMulai.trim();
	const acuan = input.tanggalAcuan.trim();
	const masa = hitungMasaKerja(mulai, acuan);
	// Hak lahir sehari setelah 12 bulan genap, sedangkan masa kerja dihitung inklusif.
	const tahun = Math.floor(
		hitungMasaKerja(mulai, geserHari(acuan, -1)).bulanPenuh / 12
	);
	const berhak = tahun >= 1;
	const hak = berhak ? input.hakCutiTahunan : 0;
	const sisa = hak + input.sisaTahunLalu - input.cutiTerpakai;
	const upahSehari = (input.upahPokok + input.tunjanganTetap) / pembagi;
	const kelipatanLima = Math.floor(tahun / 5);

	return {
		status: "valid",
		errors: [],
		masaKerja: {
			tahun: Math.floor(masa.bulanPenuh / 12),
			bulan: masa.bulanPenuh % 12,
			hari: masa.sisaHari,
		},
		berhakCutiTahunan: berhak,
		tanggalBerhakCuti: ulangTahunKerja(mulai, 1),
		periodeMulai: berhak ? ulangTahunKerja(mulai, tahun) : null,
		periodeAkhir: berhak ? akhirSetelahBulan(mulai, (tahun + 1) * 12) : null,
		sisaCuti: Math.max(sisa, 0),
		cutiMinus: sisa < 0,
		hakDiBawahMinimum: input.hakCutiTahunan < 12,
		istirahatPanjangTerakhir:
			kelipatanLima > 0 ? ulangTahunKerja(mulai, kelipatanLima * 5) : null,
		istirahatPanjangBerikutnya: ulangTahunKerja(mulai, (kelipatanLima + 1) * 5),
		pembagi,
		upahSehari,
		uangPengganti: Math.round(Math.max(sisa, 0) * upahSehari),
	};
}
